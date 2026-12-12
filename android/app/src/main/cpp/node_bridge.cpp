#include <jni.h>
#include <android/log.h>
#include <dlfcn.h>
#include <cstdlib>
#include <string>
#include <vector>

#define LOG_TAG "HoshinoNodeJNI"
#define LOGI(...) __android_log_print(ANDROID_LOG_INFO, LOG_TAG, __VA_ARGS__)
#define LOGE(...) __android_log_print(ANDROID_LOG_ERROR, LOG_TAG, __VA_ARGS__)

namespace {
using NodeStartFn = int (*)(int argc, char **argv);

NodeStartFn resolveNodeStartSymbol(void *handle) {
    if (!handle) return nullptr;
    const char *candidates[] = {
        "_ZN4node5StartEiPPc",
        "node_start",
        "StartNode"
    };
    for (const char *sym : candidates) {
        void *fn = dlsym(handle, sym);
        if (fn) {
            LOGI("Resolved libnode entry symbol: %s", sym);
            return reinterpret_cast<NodeStartFn>(fn);
        }
    }
    return nullptr;
}
} // namespace

extern "C" JNIEXPORT jboolean JNICALL
Java_com_xnsivy_hoshino_container_NodeContainerJni_nativeIsLibNodeAvailable(
    JNIEnv *env,
    jobject /*thiz*/,
    jstring jLibPath
) {
    const char *libPathChars = jLibPath ? env->GetStringUTFChars(jLibPath, nullptr) : nullptr;
    void *handle = dlopen(
        libPathChars && libPathChars[0] != '\0' ? libPathChars : "libnode.so",
        RTLD_LAZY | RTLD_GLOBAL
    );
    if (libPathChars) {
        env->ReleaseStringUTFChars(jLibPath, libPathChars);
    }
    if (!handle) {
        return JNI_FALSE;
    }
    NodeStartFn startFn = resolveNodeStartSymbol(handle);
    return startFn != nullptr ? JNI_TRUE : JNI_FALSE;
}

extern "C" JNIEXPORT jint JNICALL
Java_com_xnsivy_hoshino_container_NodeContainerJni_nativeStartNode(
    JNIEnv *env,
    jobject /*thiz*/,
    jstring jLibPath,
    jobjectArray jArgs,
    jobjectArray jEnvKeys,
    jobjectArray jEnvVals
) {
    if (jEnvKeys && jEnvVals) {
        jsize keyCount = env->GetArrayLength(jEnvKeys);
        jsize valCount = env->GetArrayLength(jEnvVals);
        jsize count = keyCount < valCount ? keyCount : valCount;
        for (jsize i = 0; i < count; ++i) {
            auto jKey = static_cast<jstring>(env->GetObjectArrayElement(jEnvKeys, i));
            auto jVal = static_cast<jstring>(env->GetObjectArrayElement(jEnvVals, i));
            if (jKey && jVal) {
                const char *k = env->GetStringUTFChars(jKey, nullptr);
                const char *v = env->GetStringUTFChars(jVal, nullptr);
                if (k && v) {
                    setenv(k, v, 1);
                }
                if (k) env->ReleaseStringUTFChars(jKey, k);
                if (v) env->ReleaseStringUTFChars(jVal, v);
            }
            if (jKey) env->DeleteLocalRef(jKey);
            if (jVal) env->DeleteLocalRef(jVal);
        }
    }

    const char *libPathChars = jLibPath ? env->GetStringUTFChars(jLibPath, nullptr) : nullptr;
    void *handle = dlopen(
        libPathChars && libPathChars[0] != '\0' ? libPathChars : "libnode.so",
        RTLD_NOW | RTLD_GLOBAL
    );
    if (libPathChars) {
        env->ReleaseStringUTFChars(jLibPath, libPathChars);
    }

    if (!handle) {
        LOGE("dlopen(libnode.so) failed: %s", dlerror());
        return -10;
    }

    NodeStartFn startFn = resolveNodeStartSymbol(handle);
    if (!startFn) {
        LOGE("Unable to resolve node::Start symbol in libnode.so");
        return -11;
    }

    jsize argc = jArgs ? env->GetArrayLength(jArgs) : 0;
    if (argc <= 0) {
        LOGE("Missing argv entries for libnode.so");
        return -12;
    }

    std::vector<std::string> argStrings;
    argStrings.reserve(static_cast<size_t>(argc));
    for (jsize i = 0; i < argc; ++i) {
        auto jStr = static_cast<jstring>(env->GetObjectArrayElement(jArgs, i));
        const char *chars = jStr ? env->GetStringUTFChars(jStr, nullptr) : "";
        argStrings.emplace_back(chars ? chars : "");
        if (jStr) {
            if (chars) env->ReleaseStringUTFChars(jStr, chars);
            env->DeleteLocalRef(jStr);
        }
    }

    std::vector<char *> argvPtrs;
    argvPtrs.reserve(argStrings.size() + 1);
    for (auto &s : argStrings) {
        argvPtrs.push_back(s.data());
    }
    argvPtrs.push_back(nullptr);

    LOGI("Booting isolated Hoshino backend via libnode.so (argc=%d)", argc);
    int exitCode = startFn(static_cast<int>(argc), argvPtrs.data());
    LOGI("libnode.so exited with code %d", exitCode);
    return static_cast<jint>(exitCode);
}
