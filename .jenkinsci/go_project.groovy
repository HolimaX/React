#!/usr/bin/env groovy

package com.go_project

// Usage: Golang_GitManager.clone(this, "https://github.com/your-org/your-go-integration.git", "*/master", "myGitUserID", "https://artifacts.example.com/go/golang_integration.so", "soLibCredsId");
class Golang_GitManager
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
        if (!new File(branchID + '/golang_integration.so').exists() && artifactUrl) {
            if (!artifactUrl.startsWith('https://')) {
                throw new IllegalArgumentException('Artifact download URL must use HTTPS.')
            }
            scriptRef.withCredentials([scriptRef.usernamePassword(credentialsId: soLibCredsId, usernameVariable: 'SO_USER', passwordVariable: 'SO_PASS')]) {
                scriptRef.sh(script: 'curl --fail --silent --show-error --location -u "$SO_USER:$SO_PASS" -o "$1/golang_integration.so" "$2"', label: 'Download Go integration library')
            }
        }
        System.loadLibrary(branchID + '/golang_integration.so');
        setJNIInterface();
        refreshJNIInterface();
    }
}
