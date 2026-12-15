pipeline {
    agent any

    environment {
        IMAGE_NAME = "financial-allocation-calculator"
        CONTAINER_NAME = "financial-allocation-calculator"
    }

    options {
        skipDefaultCheckout(true)
    }

    stages {

        stage('Clean Workspace') {
            steps {
                cleanWs()
            }
        }

        stage('Checkout from Git') {
            steps {
                git branch: 'master',
                    url: 'https://github.com/mr-d-nobody/financial-allocation-calculator.git'
            }
        }

        stage('Docker Build') {
            steps {
                sh 'docker build -t $IMAGE_NAME .'
            }
        }

        stage('Clean Up Old Container') {
            steps {
                sh '''
                    if docker container inspect "$CONTAINER_NAME" > /dev/null 2>&1; then
                        docker stop "$CONTAINER_NAME"
                        docker rm "$CONTAINER_NAME"
                    fi
                '''
            }
        }

        stage('Deploy to Container') {
            steps {
                sh '''
                    docker run -d \
                    --name $CONTAINER_NAME \
                    -p 8081:80 \
                    $IMAGE_NAME
                '''
            }
        }
    }

    post {
        success {
            echo 'Deployment Successful!'
        }

        failure {
            echo 'Pipeline Failed!'
        }
    }
}
