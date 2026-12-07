# terraform/dev/outputs.tf

output "iq_api_endpoint" {
  value = aws_apigatewayv2_api.iq_api.api_endpoint
}
