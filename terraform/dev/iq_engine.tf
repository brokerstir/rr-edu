# terraform/dev/iq_engine.tf
#
# Adaptive IQ Engine backend (IAM, Lambda, CloudWatch Logs, HTTP API Gateway v2)

locals {
  iq_repo_root    = abspath("${path.module}/../..")
  iq_staging_dir  = "${path.module}/.build/iq_engine"
  iq_package_json = jsonencode({ type = "module" })
}

data "aws_caller_identity" "current" {}
data "aws_region" "current" {}

# Stage the Lambda ESM bundle (lambda/iqEngine.mjs + shared src/ modules)
resource "terraform_data" "iq_lambda_stage" {
  triggers_replace = {
    handler_hash   = filemd5("${local.iq_repo_root}/lambda/iqEngine.mjs")
    engine_hash    = filemd5("${local.iq_repo_root}/src/utils/irtEngine.js")
    item_bank_hash = filemd5("${local.iq_repo_root}/src/data/iqItemBank.js")
    package_json   = local.iq_package_json
  }

  provisioner "local-exec" {
    command = <<-EOT
      rm -rf "${local.iq_staging_dir}" && \
      mkdir -p "${local.iq_staging_dir}/lambda" "${local.iq_staging_dir}/src/utils" "${local.iq_staging_dir}/src/data" && \
      cp "${local.iq_repo_root}/lambda/iqEngine.mjs" "${local.iq_staging_dir}/lambda/" && \
      cp "${local.iq_repo_root}/src/utils/irtEngine.js" "${local.iq_staging_dir}/src/utils/" && \
      cp "${local.iq_repo_root}/src/data/iqItemBank.js" "${local.iq_staging_dir}/src/data/" && \
      printf '{"type":"module"}\n' > "${local.iq_staging_dir}/package.json"
    EOT
  }
}

data "archive_file" "iq_lambda_zip" {
  type        = "zip"
  source_dir  = local.iq_staging_dir
  output_path = "${path.module}/.build/iq-lambda.zip"

  depends_on = [terraform_data.iq_lambda_stage]
}

resource "aws_iam_role" "iq_engine_role" {
  name = "rr-edu-iq-engine-dev-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Principal = {
          Service = "lambda.amazonaws.com"
        }
        Action = "sts:AssumeRole"
      }
    ]
  })
}

resource "aws_iam_role_policy_attachment" "iq_engine_basic_logs" {
  role       = aws_iam_role.iq_engine_role.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
}

resource "aws_iam_role_policy" "iq_engine_dynamodb" {
  name = "rr-edu-iq-dynamodb-access"
  role = aws_iam_role.iq_engine_role.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Action = [
          "dynamodb:GetItem",
          "dynamodb:PutItem",
          "dynamodb:UpdateItem",
          "dynamodb:Query"
        ]
        Resource = "arn:aws:dynamodb:${data.aws_region.current.name}:${data.aws_caller_identity.current.account_id}:table/${module.dev_site.dynamodb_table_name}"
      }
    ]
  })
}

resource "aws_cloudwatch_log_group" "iq_engine_logs" {
  name = "/aws/lambda/rr-edu-iq-engine-dev"
}

resource "aws_lambda_function" "iq_engine" {
  function_name = "rr-edu-iq-engine-dev"
  role          = aws_iam_role.iq_engine_role.arn
  runtime       = "nodejs20.x"
  handler       = "lambda/iqEngine.handler"
  filename      = data.archive_file.iq_lambda_zip.output_path
  timeout       = 15
  memory_size   = 256

  environment {
    variables = {
      TABLE_NAME = module.dev_site.dynamodb_table_name
    }
  }

  depends_on = [
    aws_iam_role_policy_attachment.iq_engine_basic_logs,
    aws_iam_role_policy.iq_engine_dynamodb,
    aws_cloudwatch_log_group.iq_engine_logs,
  ]
}

resource "aws_apigatewayv2_api" "iq_api" {
  name          = "rr-edu-iq-api-dev"
  protocol_type = "HTTP"

  cors_configuration {
    allow_headers = ["content-type", "authorization"]
    allow_methods = ["GET", "POST", "OPTIONS"]
    allow_origins = [
      "https://dev.robertrisk.com",
      "http://localhost:5173",
    ]
  }
}

resource "aws_apigatewayv2_authorizer" "cognito_jwt" {
  api_id           = aws_apigatewayv2_api.iq_api.id
  authorizer_type  = "JWT"
  name             = "cognito-jwt"
  identity_sources = ["$request.header.Authorization"]

  jwt_configuration {
    audience = [module.dev_site.user_pool_client_id]
    issuer   = "https://cognito-idp.${data.aws_region.current.name}.amazonaws.com/${module.dev_site.user_pool_id}"
  }
}

resource "aws_apigatewayv2_integration" "iq_engine" {
  api_id                 = aws_apigatewayv2_api.iq_api.id
  integration_type       = "AWS_PROXY"
  integration_uri        = aws_lambda_function.iq_engine.arn
  integration_method     = "POST"
  payload_format_version = "2.0"
}

resource "aws_apigatewayv2_route" "iq_start" {
  api_id             = aws_apigatewayv2_api.iq_api.id
  route_key          = "POST /iq/start"
  target             = "integrations/${aws_apigatewayv2_integration.iq_engine.id}"
  authorization_type = "JWT"
  authorizer_id      = aws_apigatewayv2_authorizer.cognito_jwt.id
}

resource "aws_apigatewayv2_route" "iq_answer" {
  api_id             = aws_apigatewayv2_api.iq_api.id
  route_key          = "POST /iq/answer"
  target             = "integrations/${aws_apigatewayv2_integration.iq_engine.id}"
  authorization_type = "JWT"
  authorizer_id      = aws_apigatewayv2_authorizer.cognito_jwt.id
}

resource "aws_apigatewayv2_route" "iq_session_get" {
  api_id             = aws_apigatewayv2_api.iq_api.id
  route_key          = "GET /iq/session/{sessionId}"
  target             = "integrations/${aws_apigatewayv2_integration.iq_engine.id}"
  authorization_type = "JWT"
  authorizer_id      = aws_apigatewayv2_authorizer.cognito_jwt.id
}

resource "aws_apigatewayv2_stage" "iq_default" {
  api_id      = aws_apigatewayv2_api.iq_api.id
  name        = "$default"
  auto_deploy = true
}

resource "aws_lambda_permission" "apigw_invoke" {
  statement_id  = "apigw-invoke-1sovdt78g7"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.iq_engine.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.iq_api.execution_arn}/*/*"
}
