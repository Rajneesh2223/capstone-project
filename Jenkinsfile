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
                    sh 'npm ci'
                }
            }
        }

        stage('Backend Quality Gates') {
            steps {
                dir('backend') {
                    sh 'npm run lint'
                    sh 'npm test'
                }
            }
        }
        
        stage('Build & Push Backend Image') {
            steps {
                withCredentials([usernamePassword(credentialsId: 'dockerhub-credentials', passwordVariable: 'DOCKER_PASS', usernameVariable: 'DOCKER_USER')]) {
                    script {
                        def imageName = "${DOCKER_USER}/backend-app:${BUILD_NUMBER}"
                        def dockerImage = docker.build(imageName, "--platform linux/amd64 ./backend")
                        docker.withRegistry('https://registry.hub.docker.com', 'dockerhub-credentials') {
                            dockerImage.push()
                            dockerImage.push('latest')
                        }
                    }
                }
            }
        }
        
        stage('Build & Push Frontend Image') {
            steps {
                withCredentials([usernamePassword(credentialsId: 'dockerhub-credentials', passwordVariable: 'DOCKER_PASS', usernameVariable: 'DOCKER_USER')]) {
                    script {
                        def imageName = "${DOCKER_USER}/frontend-app:${BUILD_NUMBER}"
                        def dockerImage = docker.build(imageName, "--platform linux/amd64 ./frontend")
                        docker.withRegistry('https://registry.hub.docker.com', 'dockerhub-credentials') {
                            dockerImage.push()
                            dockerImage.push('latest')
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
                    sh "kubectl set image deployment/backend-deployment backend=${DOCKER_USER}/backend-app:${BUILD_NUMBER}"
                    sh "kubectl set image deployment/frontend-deployment frontend=${DOCKER_USER}/frontend-app:${BUILD_NUMBER}"
                    sh 'kubectl rollout status deployment/backend-deployment --timeout=120s'
                    sh 'kubectl rollout status deployment/frontend-deployment --timeout=120s'
                }
            }
        }
    }
}
