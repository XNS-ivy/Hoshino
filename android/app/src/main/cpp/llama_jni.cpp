#include <jni.h>
#include <android/log.h>
#include <algorithm>
#include <cstdint>
#include <mutex>
#include <string>
#include <sys/stat.h>
#include <type_traits>
#include <utility>
#include <vector>

#if defined(HOSHINO_HAS_LLAMA_CPP) && HOSHINO_HAS_LLAMA_CPP == 1
#include "llama.h"
#endif

#define LOG_TAG "HoshinoLlamaJNI"
#define LOGI(...) __android_log_print(ANDROID_LOG_INFO, LOG_TAG, __VA_ARGS__)
#define LOGE(...) __android_log_print(ANDROID_LOG_ERROR, LOG_TAG, __VA_ARGS__)

namespace {

std::mutex g_llama_mutex;
std::string g_last_error;
int g_context_size = 2048;
int g_threads = 4;
int g_estimated_ram_mb = 0;

#if defined(HOSHINO_HAS_LLAMA_CPP) && HOSHINO_HAS_LLAMA_CPP == 1
llama_model *g_model = nullptr;
bool g_backend_ready = false;

void ensureBackendReady() {
    if (!g_backend_ready) {
        llama_backend_init();
        g_backend_ready = true;
    }
}

void unloadModelLocked() {
    if (g_model != nullptr) {
        llama_model_free(g_model);
        g_model = nullptr;
    }
    g_estimated_ram_mb = 0;
}

int computeFileSizeMb(const char *path) {
    struct stat st {};
    if (stat(path, &st) != 0 || st.st_size <= 0) {
        return 0;
    }
    // Add ~160 MB runtime KV cache & scratch headroom estimate
    int fileMb = static_cast<int>(st.st_size / (1024LL * 1024LL));
    return fileMb + 160;
}

bool endsWith(const std::string &str, const std::string &suffix) {
    if (suffix.empty() || str.size() < suffix.size()) {
        return false;
    }
    return str.compare(str.size() - suffix.size(), suffix.size(), suffix) == 0;
}

template <typename Params, typename = void>
struct has_load_mode : std::false_type {};

template <typename Params>
struct has_load_mode<Params, std::void_t<decltype(std::declval<Params &>().load_mode)>>
    : std::true_type {};

template <typename Params, typename = void>
struct has_use_mmap : std::false_type {};

template <typename Params>
struct has_use_mmap<Params, std::void_t<decltype(std::declval<Params &>().use_mmap)>>
    : std::true_type {};

template <typename Params>
void configureModelLoadMode(Params &mparams) {
    if constexpr (has_load_mode<Params>::value) {
        // llama.cpp v1.1.1+: LLAMA_LOAD_MODE_MMAP = 1
        mparams.load_mode = static_cast<decltype(mparams.load_mode)>(1);
    } else if constexpr (has_use_mmap<Params>::value) {
        mparams.use_mmap = true;
        mparams.use_mlock = false;
    }
}
#endif

} // namespace

extern "C" JNIEXPORT jboolean JNICALL
Java_com_xnsivy_hoshino_llm_LlamaJniBridge_nativeIsCompiledWithLlama(
    JNIEnv * /*env*/,
    jobject /*thiz*/
) {
#if defined(HOSHINO_HAS_LLAMA_CPP) && HOSHINO_HAS_LLAMA_CPP == 1
    return JNI_TRUE;
#else
    return JNI_FALSE;
#endif
}

extern "C" JNIEXPORT jstring JNICALL
Java_com_xnsivy_hoshino_llm_LlamaJniBridge_nativeGetLastError(
    JNIEnv *env,
    jobject /*thiz*/
) {
    std::lock_guard<std::mutex> lock(g_llama_mutex);
    return env->NewStringUTF(g_last_error.c_str());
}

extern "C" JNIEXPORT jint JNICALL
Java_com_xnsivy_hoshino_llm_LlamaJniBridge_nativeGetEstimatedRamMb(
    JNIEnv * /*env*/,
    jobject /*thiz*/
) {
    std::lock_guard<std::mutex> lock(g_llama_mutex);
    return static_cast<jint>(g_estimated_ram_mb);
}

extern "C" JNIEXPORT jint JNICALL
Java_com_xnsivy_hoshino_llm_LlamaJniBridge_nativeLoadModel(
    JNIEnv *env,
    jobject /*thiz*/,
    jstring jModelPath,
    jint jContextSize,
    jint jThreads
) {
    std::lock_guard<std::mutex> lock(g_llama_mutex);
    if (!jModelPath) {
        g_last_error = "Model path is null";
        return -1;
    }

    const char *pathChars = env->GetStringUTFChars(jModelPath, nullptr);
    std::string modelPath = pathChars ? pathChars : "";
    if (pathChars) {
        env->ReleaseStringUTFChars(jModelPath, pathChars);
    }

    if (modelPath.empty()) {
        g_last_error = "Model path is empty";
        return -2;
    }

#if defined(HOSHINO_HAS_LLAMA_CPP) && HOSHINO_HAS_LLAMA_CPP == 1
    ensureBackendReady();
    unloadModelLocked();

    llama_model_params mparams = llama_model_default_params();
    configureModelLoadMode(mparams);

    llama_model *loaded = llama_model_load_from_file(modelPath.c_str(), mparams);
    if (!loaded) {
        g_last_error = "llama_model_load_from_file failed for " + modelPath;
        LOGE("%s", g_last_error.c_str());
        return -3;
    }

    g_model = loaded;
    g_context_size = std::clamp(static_cast<int>(jContextSize), 512, 4096);
    g_threads = std::clamp(static_cast<int>(jThreads), 1, 8);
    g_estimated_ram_mb = computeFileSizeMb(modelPath.c_str());
    g_last_error.clear();

    LOGI("Loaded GGUF model (%s), ctx=%d, threads=%d, estRamMb=%d",
         modelPath.c_str(), g_context_size, g_threads, g_estimated_ram_mb);
    return 0;
#else
    (void) jContextSize;
    (void) jThreads;
    g_last_error = "libhoshino_llama_jni compiled without third_party/llama.cpp sources";
    LOGE("%s", g_last_error.c_str());
    return -99;
#endif
}

extern "C" JNIEXPORT void JNICALL
Java_com_xnsivy_hoshino_llm_LlamaJniBridge_nativeUnloadModel(
    JNIEnv * /*env*/,
    jobject /*thiz*/
) {
    std::lock_guard<std::mutex> lock(g_llama_mutex);
#if defined(HOSHINO_HAS_LLAMA_CPP) && HOSHINO_HAS_LLAMA_CPP == 1
    unloadModelLocked();
    LOGI("Unloaded active GGUF model and freed native weights");
#endif
    g_last_error.clear();
}

extern "C" JNIEXPORT jstring JNICALL
Java_com_xnsivy_hoshino_llm_LlamaJniBridge_nativeGenerateCompletion(
    JNIEnv *env,
    jobject /*thiz*/,
    jstring jPrompt,
    jint jMaxTokens,
    jfloat jTemperature,
    jstring jStopSeq
) {
    std::lock_guard<std::mutex> lock(g_llama_mutex);

#if defined(HOSHINO_HAS_LLAMA_CPP) && HOSHINO_HAS_LLAMA_CPP == 1
    if (!g_model) {
        g_last_error = "No GGUF model currently loaded";
        return env->NewStringUTF("");
    }

    const char *promptChars = jPrompt ? env->GetStringUTFChars(jPrompt, nullptr) : "";
    std::string prompt = promptChars ? promptChars : "";
    if (jPrompt && promptChars) {
        env->ReleaseStringUTFChars(jPrompt, promptChars);
    }

    const char *stopChars = jStopSeq ? env->GetStringUTFChars(jStopSeq, nullptr) : "";
    std::string stopSeq = stopChars ? stopChars : "";
    if (jStopSeq && stopChars) {
        env->ReleaseStringUTFChars(jStopSeq, stopChars);
    }

    const llama_vocab *vocab = llama_model_get_vocab(g_model);
    if (!vocab) {
        g_last_error = "Failed to access GGUF vocabulary";
        return env->NewStringUTF("");
    }

    const int n_predict = std::clamp(static_cast<int>(jMaxTokens), 16, 1024);
    int n_prompt = -llama_tokenize(
        vocab,
        prompt.c_str(),
        static_cast<int32_t>(prompt.size()),
        nullptr,
        0,
        true,
        true
    );
    if (n_prompt <= 0) {
        g_last_error = "Failed to size prompt tokens";
        return env->NewStringUTF("");
    }

    std::vector<llama_token> prompt_tokens(static_cast<size_t>(n_prompt));
    int tokenized = llama_tokenize(
        vocab,
        prompt.c_str(),
        static_cast<int32_t>(prompt.size()),
        prompt_tokens.data(),
        static_cast<int32_t>(prompt_tokens.size()),
        true,
        true
    );
    if (tokenized < 0) {
        g_last_error = "Prompt tokenization failed";
        return env->NewStringUTF("");
    }
    prompt_tokens.resize(static_cast<size_t>(tokenized));

    const int max_prompt_budget = std::max(128, g_context_size - n_predict - 16);
    if (static_cast<int>(prompt_tokens.size()) > max_prompt_budget) {
        size_t drop = prompt_tokens.size() - static_cast<size_t>(max_prompt_budget);
        prompt_tokens.erase(prompt_tokens.begin(), prompt_tokens.begin() + static_cast<std::ptrdiff_t>(drop));
    }

    llama_context_params ctx_params = llama_context_default_params();
    ctx_params.n_ctx = static_cast<uint32_t>(g_context_size);
    ctx_params.n_batch = static_cast<uint32_t>(std::min(512, g_context_size));
    ctx_params.n_threads = g_threads;
    ctx_params.n_threads_batch = g_threads;
    ctx_params.no_perf = true;

    llama_context *ctx = llama_init_from_model(g_model, ctx_params);
    if (!ctx) {
        g_last_error = "llama_init_from_model failed";
        return env->NewStringUTF("");
    }

    llama_sampler_chain_params sparams = llama_sampler_chain_default_params();
    sparams.no_perf = true;
    llama_sampler *smpl = llama_sampler_chain_init(sparams);
    float temp = static_cast<float>(jTemperature);
    if (temp <= 0.01f) {
        llama_sampler_chain_add(smpl, llama_sampler_init_greedy());
    } else {
        llama_sampler_chain_add(smpl, llama_sampler_init_top_k(40));
        llama_sampler_chain_add(smpl, llama_sampler_init_top_p(0.90f, 1));
        llama_sampler_chain_add(smpl, llama_sampler_init_temp(temp));
        llama_sampler_chain_add(smpl, llama_sampler_init_dist(LLAMA_DEFAULT_SEED));
    }

    std::string generated;
    generated.reserve(static_cast<size_t>(n_predict) * 4);

    bool decode_ok = true;
    const size_t chunk_cap = static_cast<size_t>(ctx_params.n_batch);
    for (size_t offset = 0; offset < prompt_tokens.size(); offset += chunk_cap) {
        int32_t len = static_cast<int32_t>(std::min(chunk_cap, prompt_tokens.size() - offset));
        llama_batch batch = llama_batch_get_one(prompt_tokens.data() + offset, len);
        if (llama_decode(ctx, batch) != 0) {
            g_last_error = "llama_decode failed during prompt prefill";
            decode_ok = false;
            break;
        }
    }

    if (decode_ok) {
        for (int step = 0; step < n_predict; ++step) {
            llama_token next_tok = llama_sampler_sample(smpl, ctx, -1);
            if (llama_vocab_is_eog(vocab, next_tok)) {
                break;
            }

            char piece_buf[256];
            int piece_len = llama_token_to_piece(vocab, next_tok, piece_buf, sizeof(piece_buf), 0, true);
            if (piece_len > 0) {
                generated.append(piece_buf, static_cast<size_t>(piece_len));
                if (!stopSeq.empty() && endsWith(generated, stopSeq)) {
                    generated.erase(generated.size() - stopSeq.size());
                    break;
                }
            }

            llama_batch next_batch = llama_batch_get_one(&next_tok, 1);
            if (llama_decode(ctx, next_batch) != 0) {
                LOGE("llama_decode failed at token step %d", step);
                break;
            }
        }
        g_last_error.clear();
    }

    llama_sampler_free(smpl);
    llama_free(ctx);

    return env->NewStringUTF(generated.c_str());
#else
    (void) jPrompt;
    (void) jMaxTokens;
    (void) jTemperature;
    (void) jStopSeq;
    g_last_error = "libhoshino_llama_jni compiled without third_party/llama.cpp sources";
    return env->NewStringUTF("");
#endif
}
