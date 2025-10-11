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
        withEnv([
            'HOME=/var/lib/jenkins',  // or /home/jenkins - check where Jenkins home is
            'KUBECONFIG=/var/lib/jenkins/.kube/config'  // or /home/jenkins/.kube/config
        ]) {
            echo "Creating ConfigMap with Ansible..."
            dir('ansible') {
                sh 'ansible-playbook -i inventory.yml create-configmap.yml'
            }

            echo "Deploying Kubernetes manifests..."
            sh 'kubectl apply -f ./kubernetes/'
        }
    }
}
        // The extra brace was removed from here.
        
       stage('Deploy to Kubernetes') {
    steps {
        withEnv([
            'HOME=/home/jenkins',
            'KUBECONFIG=/home/jenkins/.kube/config'
        ]) {
            sh 'kubectl apply -f ./kubernetes/backend-deployment.yaml'
            sh 'kubectl apply -f ./kubernetes/backend-service.yaml'
            sh 'kubectl apply -f ./kubernetes/frontend-deployment.yaml'
            sh 'kubectl apply -f ./kubernetes/frontend-service.yaml'
        }
    }
}
    }
}