#!/usr/bin/env groovy

package com.python_project

// Usage: Python_GitManager.clone(this, "https://github.com/your-org/your-python-integration.git", "*/master", "myGitUserID", "https://artifacts.example.com/python/python_integration.so", "soLibCredsId");
class Python_GitManager
{
    public static void clone(Script scriptRef, String gitURLString, String branchID, String gitUserID, String artifactUrl, String soLibCredsId)
    {
        // clone repo with integration
        scriptRef.checkout([
            $class: 'GitSCM',
            branches: [[name: branchID]],
            doGenerateSubmoduleConfigurations: false,
            extensions: [[$class: 'CleanCheckout']],
            submoduleCfg: [],
            userRemoteConfigs: [[credentialsId: gitUserID, url: gitURLString]]
        ])
        // download shared library via HTTPS using Jenkins-managed credentials if not present in repo
        if (!new File(branchID + '/python_integration.cpython-36m-x86_64-linux-gnu.so').exists() && artifactUrl) {
            if (!artifactUrl.startsWith('https://')) {
                throw new IllegalArgumentException('Artifact download URL must use HTTPS.')
            }
            scriptRef.withCredentials([scriptRef.usernamePassword(credentialsId: soLibCredsId, usernameVariable: 'SO_USER', passwordVariable: 'SO_PASS')]) {
                scriptRef.sh(script: 'curl --fail --silent --show-error --location -u "$SO_USER:$SO_PASS" -o "$1/python_integration.cpython-36m-x86_64-linux-gnu.so" "$2"', label: 'Download Python integration library')
            }
        }
        System.loadLibrary(branchID + '/python_integration.cpython-36m-x86_64-linux-gnu.so');
        setJNIInterface();
        refreshJNIInterface();
    }
}
