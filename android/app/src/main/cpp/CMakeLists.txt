cmake_minimum_required(VERSION 3.22.1)
project(hoshino_native LANGUAGES C CXX)

find_library(log-lib log)
find_library(android-lib android)

# 1. Layer-1 Node.js bridge (dynamic dlopen("libnode.so") inside :container process)
add_library(
    hoshino_node_bridge
    SHARED
    node_bridge.cpp
)

target_link_libraries(
    hoshino_node_bridge
    ${log-lib}
    dl
)

# 2. Idea-4 On-Device LLM bridge (static llama.cpp when third_party/llama.cpp is staged)
set(HOSHINO_LLAMA_DIR "${CMAKE_CURRENT_SOURCE_DIR}/third_party/llama.cpp")
if(DEFINED ENV{HOSHINO_LLAMA_CPP_DIR} AND EXISTS "$ENV{HOSHINO_LLAMA_CPP_DIR}/CMakeLists.txt")
    set(HOSHINO_LLAMA_DIR "$ENV{HOSHINO_LLAMA_CPP_DIR}")
endif()

add_library(
    hoshino_llama_jni
    SHARED
    llama_jni.cpp
)

if(EXISTS "${HOSHINO_LLAMA_DIR}/CMakeLists.txt")
    message(STATUS "Hoshino Native: Building embedded llama.cpp from ${HOSHINO_LLAMA_DIR}")

    set(BUILD_SHARED_LIBS OFF CACHE BOOL "" FORCE)
    set(LLAMA_BUILD_COMMON OFF CACHE BOOL "" FORCE)
    set(LLAMA_BUILD_TESTS OFF CACHE BOOL "" FORCE)
    set(LLAMA_BUILD_EXAMPLES OFF CACHE BOOL "" FORCE)
    set(LLAMA_BUILD_TOOLS OFF CACHE BOOL "" FORCE)
    set(LLAMA_BUILD_SERVER OFF CACHE BOOL "" FORCE)
    set(LLAMA_CURL OFF CACHE BOOL "" FORCE)
    set(GGML_OPENMP OFF CACHE BOOL "" FORCE)
    set(GGML_NATIVE OFF CACHE BOOL "" FORCE)

    add_subdirectory("${HOSHINO_LLAMA_DIR}" llama_cpp_build EXCLUDE_FROM_ALL)

    target_compile_definitions(hoshino_llama_jni PRIVATE HOSHINO_HAS_LLAMA_CPP=1)
    target_include_directories(
        hoshino_llama_jni
        PRIVATE
        "${HOSHINO_LLAMA_DIR}/include"
        "${HOSHINO_LLAMA_DIR}/ggml/include"
    )
    target_compile_options(hoshino_llama_jni PRIVATE -O3 -fvisibility=hidden)
    target_link_libraries(
        hoshino_llama_jni
        PRIVATE
        llama
        ggml
        ${android-lib}
        ${log-lib}
    )
else()
    message(WARNING "Hoshino Native: third_party/llama.cpp not found; compiling hoshino_llama_jni in stub standby mode.")
    target_compile_definitions(hoshino_llama_jni PRIVATE HOSHINO_HAS_LLAMA_CPP=0)
    target_link_libraries(
        hoshino_llama_jni
        PRIVATE
        ${android-lib}
        ${log-lib}
    )
endif()
