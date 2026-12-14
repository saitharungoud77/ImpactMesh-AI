# Documents in S3: the knowledge base the root-cause agent and the chat bot use (backend/knowledge) and the
# project notes (docs/). The instance syncs knowledge/ from here at boot, so updating a document is an
# upload plus a restart, with no code change. Private, encrypted and versioned.
resource "aws_s3_bucket" "docs" {
  bucket_prefix = "${var.project}-docs-"
  force_destroy = true
}

resource "aws_s3_bucket_public_access_block" "docs" {
  bucket                  = aws_s3_bucket.docs.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_server_side_encryption_configuration" "docs" {
  bucket = aws_s3_bucket.docs.id
  rule {
    apply_server_side_encryption_by_default { sse_algorithm = "AES256" }
  }
}

resource "aws_s3_bucket_versioning" "docs" {
  bucket = aws_s3_bucket.docs.id
  versioning_configuration { status = "Enabled" }
}

locals {
  knowledge_dir = "${path.module}/../../backend/knowledge"
  notes_dir     = "${path.module}/../../docs"
}

resource "aws_s3_object" "knowledge" {
  for_each     = fileset(local.knowledge_dir, "*.md")
  bucket       = aws_s3_bucket.docs.id
  key          = "knowledge/${each.value}"
  source       = "${local.knowledge_dir}/${each.value}"
  etag         = filemd5("${local.knowledge_dir}/${each.value}")
  content_type = "text/markdown"
}

resource "aws_s3_object" "notes" {
  for_each     = fileset(local.notes_dir, "*.md")
  bucket       = aws_s3_bucket.docs.id
  key          = "docs/${each.value}"
  source       = "${local.notes_dir}/${each.value}"
  etag         = filemd5("${local.notes_dir}/${each.value}")
  content_type = "text/markdown"
}
