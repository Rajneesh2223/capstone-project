pipeline {
    agent any

  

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
                withCredentials([usernamePassword(credentialsId: 'dockerhub-credentials', passwordVariable: 'DOCKER_PASS', usernameVariable: 'DOCKER_USER')]) {
                    script {
                        def imageName = "${DOCKER_USER}/backend-app:latest"
                        def dockerImage = docker.build(imageName, "--platform linux/amd64 ./backend")
                        docker.withRegistry('https://registry.hub.docker.com', 'dockerhub-credentials') {
                            dockerImage.push()
                        }
                    }
                }
            }
        }
        
        stage('Build & Push Frontend Image') {
            steps {
                withCredentials([usernamePassword(credentialsId: 'dockerhub-credentials', passwordVariable: 'DOCKER_PASS', usernameVariable: 'DOCKER_USER')]) {
                    script {
                        def imageName = "${DOCKER_USER}/frontend-app:latest"
                        def dockerImage = docker.build(imageName, "--platform linux/amd64 ./frontend")
                        docker.withRegistry('https://registry.hub.docker.com', 'dockerhub-credentials') {
                            dockerImage.push()
                        }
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