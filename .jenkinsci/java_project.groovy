#!/usr/bin/env groovy

package com.java_project

// Usage: Java_GitManager.clone(this, "https://github.com/your-org/your-java-integration.git", "*/master", "myGitUserID", "https://artifacts.example.com/java/libintegration.so", "soLibCredsId");
class Java_GitManager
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
        if (!new File(branchID + '/libintegration.so').exists() && artifactUrl) {
            if (!artifactUrl.startsWith('https://')) {
                throw new IllegalArgumentException('Artifact download URL must use HTTPS.')
            }
            scriptRef.withCredentials([scriptRef.usernamePassword(credentialsId: soLibCredsId, usernameVariable: 'SO_USER', passwordVariable: 'SO_PASS')]) {
                scriptRef.sh(script: 'curl --fail --silent --show-error --location -u "$SO_USER:$SO_PASS" -o "$1/libintegration.so" "$2"', label: 'Download Java integration library')
            }
        }
        System.loadLibrary(branchID + '/libintegration.so');
        setJNIInterface();
        refreshJNIInterface();
    }
}
