from odoo import models, fields, api
import requests
import json
import logging

_logger = logging.getLogger(__name__)


class CustomChatbotConfig(models.Model):
    _name = 'custom_chatbot.config'
    _description = 'Custom Chatbot Configuration'

    name = fields.Char(string='Configuration Name', required=True, default='Google AI Studio Config')
    api_key = fields.Char(string='API Key', required=True)
    api_url = fields.Char(
        string='API URL',
        required=True,
        default='https://generativelanguage.googleapis.com'
    )
    model_name = fields.Char(  # 👈 ye line ADD ki gayi hai
        string="Model Name",
        default="gemini-2.0-flash"
    )
    max_tokens = fields.Integer(string='Max Tokens', default=1000)
    temperature = fields.Float(string='Temperature', default=0.7)

    @api.model
    def get_config(self):
        return self.search([], limit=1)


class CustomChatbot(models.Model):
    _name = 'custom_chatbot.bot'
    _description = 'Custom AI Chatbot'

    def _call_google_ai_api(self, prompt, conversation_history=None):
        """Call Google Gemini API"""
        config = self.env['custom_chatbot.config'].get_config()
        if not config:
            _logger.error("=== CHATBOT ERROR: Configuration not found ===")
            return "Error: Chatbot configuration not found. Please check the configuration."

        # ✅ Correct Gemini API endpoint
        url = f"{config.api_url}/v1beta/models/{config.model_name}:generateContent?key={config.api_key}"
        _logger.info(f"=== CHATBOT DEBUG: Full request URL: {url} ===")

        payload = {
            "contents": [
                {"parts": [{"text": prompt}]}
            ],
            "generationConfig": {
                "temperature": config.temperature or 0.7,
                "maxOutputTokens": config.max_tokens or 512,
            }
        }

        headers = {"Content-Type": "application/json"}

        try:
            _logger.info("=== CHATBOT DEBUG: Sending request to Google Gemini ===")
            response = requests.post(url, headers=headers, data=json.dumps(payload), timeout=30)
            _logger.info(f"=== CHATBOT DEBUG: Response status: {response.status_code} ===")

            if response.status_code != 200:
                _logger.error(f"=== CHATBOT ERROR: API returned status {response.status_code} ===")
                _logger.error(f"=== CHATBOT ERROR: Response text: {response.text} ===")
                return f"API Error: Received status code {response.status_code}"

            result = response.json()
            _logger.info(f"=== CHATBOT DEBUG: Full API response: {result} ===")

            # ✅ Extract response text
            candidates = result.get("candidates", [])
            if candidates and "content" in candidates[0]:
                parts = candidates[0]["content"].get("parts", [])
                if parts and "text" in parts[0]:
                    return parts[0]["text"]

            _logger.error("=== CHATBOT ERROR: No valid content in response ===")
            return "Error: AI returned empty response."

        except requests.exceptions.RequestException as e:
            _logger.error(f"=== CHATBOT ERROR: Connection failed: {e} ===")
            return f"Connection Error: {str(e)}"
        except Exception as e:
            _logger.error(f"=== CHATBOT ERROR: Unexpected error: {e} ===")
            return f"Unexpected Error: {str(e)}"

    @api.model
    def process_message(self, message, conversation_id=None):
        """Process user message and return bot response"""
        _logger.info("=== CHATBOT DEBUG: START process_message ===")
        _logger.info(f"=== CHATBOT DEBUG: Raw message: {message} ===")
        _logger.info(f"=== CHATBOT DEBUG: Raw message type: {type(message)} ===")
        _logger.info(f"=== CHATBOT DEBUG: Raw message repr: {repr(message)} ===")
        _logger.info(f"=== CHATBOT DEBUG: Conversation ID: {conversation_id} ===")

        if message == 'None':
            return {
                'response': "Error: Received string 'None'",
                'conversation_id': conversation_id,
                'message_id': None
            }
        elif message is None:
            return {
                'response': "Error: Received Python None",
                'conversation_id': conversation_id,
                'message_id': None
            }

        try:
            message_str = str(message).strip()
            if not message_str:
                return {
                    'response': "Please provide a valid message.",
                    'conversation_id': conversation_id,
                    'message_id': None
                }
        except Exception as e:
            return {
                'response': f"Error: Could not process message: {e}",
                'conversation_id': conversation_id,
                'message_id': None
            }

        try:
            bot_response = self._call_google_ai_api(message_str, [])
            return {
                'response': bot_response,
                'conversation_id': 1,
                'message_id': 1
            }

        except Exception as e:
            _logger.error(f"=== CHATBOT ERROR: Exception in process_message: {str(e)} ===")
            return {
                'response': f"Error: {str(e)}",
                'conversation_id': conversation_id,
                'message_id': None
            }
