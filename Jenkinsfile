pipeline {
    agent any

    environment {
        CLOUDFLARE_API_TOKEN  = credentials('cloudflare-api-token')
        CLOUDFLARE_ACCOUNT_ID = credentials('cloudflare-account-id')
        SLACK_WEBHOOK         = credentials('slack-webhook')
    }

    triggers {
        pollSCM('* * * * *')
    }

    stages {
        stage('Checkout') {
            steps { checkout scm }
        }

        stage('Deploy to Cloudflare') {
            steps {
                sh 'wrangler pages deploy site/ --project-name=galsaril-admin --branch=main'
            }
        }

        stage('Smoke Test') {
            steps {
                script {
                    sleep(10)
                    def code = sh(script: 'curl -s -o /dev/null -w "%{http_code}" --max-time 15 https://admin.galsaril.com', returnStdout: true).trim()
                    if (code != '200') error("Smoke test failed: HTTP ${code}")
                }
            }
        }
    }

    post {
        success { sh """curl -s -X POST "${SLACK_WEBHOOK}" -H "Content-Type: application/json" --data '{"text":":white_check_mark: *admin-deploy* passed — admin.galsaril.com is live."}'""" }
        failure { sh """curl -s -X POST "${SLACK_WEBHOOK}" -H "Content-Type: application/json" --data '{"text":":red_circle: *admin-deploy* FAILED — check Jenkins: http://localhost:8081/job/admin-deploy/"}'""" }
    }
}
