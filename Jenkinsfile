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
        
      stage('Deploy Application') {
        steps {
            // This block correctly uses the 'Secret text' credential
            withKubeConfig(credentialsId: 'kubeconfig-credentials') {

                echo "Creating ConfigMap with Ansible..."
                dir('ansible') {
                    // We no longer need --validate=false because the connection will be trusted
                    sh 'ansible-playbook -i inventory.yml create-configmap.yml'
                }

                echo "Deploying Kubernetes manifests..."
                // A single, efficient command to apply everything in the directory
                sh 'kubectl apply -f ./kubernetes/'
            }
        }
    }
        // The extra brace was removed from here.
        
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