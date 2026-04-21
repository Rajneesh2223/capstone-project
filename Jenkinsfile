pipeline {
    agent any

    environment {
        // Set these globally for all stages
        HOME = '/var/lib/jenkins'  // Change to /home/jenkins if that's where your kubeconfig is
        KUBECONFIG = '/var/lib/jenkins/.kube/config'  // Change accordingly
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
                withCredentials([usernamePassword(credentialsId: 'dockerhub-credentials', passwordVariable: 'DOCKER_PASS', usernameVariable: 'DOCKER_USER')]) {
                    echo "Creating ConfigMap with Ansible..."
                    dir('ansible') {
                        sh 'ansible-playbook -i inventory.yml create-configmap.yml'
                    }

                    echo "Deploying Kubernetes manifests..."
                    sh 'kubectl apply -f ./kubernetes/'
                    sh "kubectl set image deployment/backend-deployment backend=${DOCKER_USER}/backend-app:latest"
                    sh "kubectl set image deployment/frontend-deployment frontend=${DOCKER_USER}/frontend-app:latest"
                }
            }
        }
    }
}
