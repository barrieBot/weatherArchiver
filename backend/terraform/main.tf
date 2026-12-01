terraform {
  required_version = ">= 1.0.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}



provider "aws" {
  region = "us-east-1"
}



resource "aws_ecr_repository" "app_repo" {
  name                 = "weather-archiver-frontend"
  image_tag_mutability = "MUTABLE"

  image_scanning_configuration {
    scan_on_push = true
  }
}


output "repository_url" {
  value = aws_ecr_repository.app_repo.repository_url
}
