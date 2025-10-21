# Google Cloud Document AI Setup Guide

This guide will help you set up Google Cloud Document AI for OCR capabilities in the application.

## Prerequisites

- A Google Cloud Platform account
- A project created in Google Cloud Console
- Billing enabled on your Google Cloud project

## Step 1: Enable Document AI API

1. Go to the [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project or create a new one
3. Navigate to **APIs & Services** > **Library**
4. Search for "Document AI API"
5. Click **Enable**

## Step 2: Create a Document AI Processor

1. Navigate to **Document AI** in the Google Cloud Console
   - Direct link: https://console.cloud.google.com/ai/document-ai
2. Click **Create Processor**
3. Select a processor type:
   - **OCR Processor** - For general text extraction
   - **Form Parser** - For structured forms
   - **Invoice Parser** - For invoices
   - Choose based on your document types
4. Enter a processor name (e.g., "Document OCR")
5. Select a region (e.g., "us" or "eu")
6. Click **Create**
7. Copy the **Processor ID** from the processor details page

## Step 3: Create a Service Account

1. Navigate to **IAM & Admin** > **Service Accounts**
   - Direct link: https://console.cloud.google.com/iam-admin/serviceaccounts
2. Click **Create Service Account**
3. Enter a name (e.g., "document-ai-service")
4. Click **Create and Continue**
5. Grant the following role:
   - **Document AI API User**
6. Click **Continue** and then **Done**

## Step 4: Create and Download Service Account Key

1. In the service accounts list, click on the service account you just created
2. Go to the **Keys** tab
3. Click **Add Key** > **Create new key**
4. Select **JSON** as the key type
5. Click **Create**
6. The JSON key file will be downloaded to your computer
7. **Important:** Store this file securely - it provides access to your Google Cloud resources

## Step 5: Configure Environment Variables

1. Copy `.env.example` to `.env` in the project root:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` and fill in your values:
   ```env
   GOOGLE_CLOUD_PROJECT_ID=your-project-id
   GOOGLE_CLOUD_LOCATION=us
   GOOGLE_CLOUD_PROCESSOR_ID=your-processor-id
   GOOGLE_APPLICATION_CREDENTIALS=/absolute/path/to/service-account-key.json
   ```

3. Replace the placeholders:
   - `your-project-id`: Your Google Cloud Project ID
   - `us`: The location where you created your processor (e.g., "us", "eu", "asia-northeast1")
   - `your-processor-id`: The Processor ID from Step 2
   - `/absolute/path/to/service-account-key.json`: Absolute path to the downloaded JSON key file

## Step 6: Verify Setup

Run the application and try processing a document. The document parser tool will now use Google Document AI OCR.

## Security Best Practices

1. **Never commit credentials to version control**
   - Add `.env` to `.gitignore`
   - The service account key file should also be in `.gitignore`

2. **Limit service account permissions**
   - Only grant the "Document AI API User" role
   - Don't use overly permissive roles

3. **Store credentials securely**
   - Keep the service account key file in a secure location
   - Use proper file permissions (e.g., `chmod 600` on Unix systems)

4. **Rotate keys regularly**
   - Create new service account keys periodically
   - Delete old keys from the Google Cloud Console

## Troubleshooting

### "Missing Google Cloud configuration" error

- Ensure all environment variables are set in `.env`
- Verify the `.env` file is in the project root
- Check that `GOOGLE_CLOUD_PROJECT_ID` and `GOOGLE_CLOUD_PROCESSOR_ID` are not empty

### "Authentication failed" error

- Verify the service account key file path is correct and absolute
- Check that the service account has the "Document AI API User" role
- Ensure the key file is valid JSON

### "Processor not found" error

- Verify the `GOOGLE_CLOUD_PROCESSOR_ID` matches the processor you created
- Check that the `GOOGLE_CLOUD_LOCATION` matches where the processor was created
- Ensure the processor is in the same project as your service account

## Pricing

Google Cloud Document AI has usage-based pricing. Check the current pricing at:
https://cloud.google.com/document-ai/pricing

- Free tier: First 1,000 pages per month
- After free tier: Pay per page processed

## Additional Resources

- [Document AI Documentation](https://cloud.google.com/document-ai/docs)
- [Document AI Processor Types](https://cloud.google.com/document-ai/docs/processors-list)
- [Authentication Guide](https://cloud.google.com/docs/authentication/getting-started)
