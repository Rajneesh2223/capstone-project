pipeline {
    agent any

    environment {
        DOCKERHUB_CREDENTIALS = credentials('dockerhub-credentials') // We'll create this in Jenkins
        DOCKERHUB_USERNAME = "rajneesh2223" // IMPORTANT: Change this!
    }

    stages {
        stage('Install Backend Dependencies') {
            steps {
                dir('backend') {
                    sh 'npm install'
                }
            }
        }
        
        stage('Build & Push Backend Image') {
            steps {
                script {
                    // build the backend image
                    def imageName = "${DOCKERHUB_USERNAME}/backend-app:latest"
                   def dockerImage = docker.build(imageName, "--platform linux/amd64 ./backend")
                    docker.withRegistry('https://registry.hub.docker.com', DOCKERHUB_CREDENTIALS) {
                        dockerImage.push()
                    }

                }
            }
        }
        
        stage('Build & Push Frontend Image') {
            steps {
                script {
                    def imageName = "${DOCKERHUB_USERNAME}/frontend-app:latest"
                    def dockerImage = docker.build(imageName, "--platform linux/amd64 ./frontend")
                    docker.withRegistry('https://registry.hub.docker.com', DOCKERHUB_CREDENTIALS) {
                        dockerImage.push()
                    }
                }
            }
        }
        
        stage('Create ConfigMap with Ansible') {
    steps {
        dir('ansible') {
            // 'bat' runs a Windows batch command
            // 'wsl' executes the command inside your default WSL environment
            bat 'wsl ansible-playbook -i inventory.yml create-configmap.yml'
        }
    }
}
        
        stage('Deploy to Kubernetes') {
            steps {
                sh 'kubectl apply -f ./kubernetes/backend-deployment.yaml'
                sh 'kubectl apply -f ./kubernetes/backend-service.yaml'
                sh 'kubectl apply -f ./kubernetes/frontend-deployment.yaml'
                sh 'kubectl apply -f ./kubernetes/frontend-service.yaml'
            }
        }
    }
}