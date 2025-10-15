from odoo import models, fields, api

class CustomChatbotConversation(models.Model):
    _name = 'custom_chatbot.conversation'
    _description = 'Custom Chatbot Conversation History'
    _order = 'create_date desc'

    name = fields.Char(string='Session ID', required=True)
    user_id = fields.Many2one('res.users', string='User', default=lambda self: self.env.user)
    message_ids = fields.One2many('custom_chatbot.message', 'conversation_id', string='Messages')
    is_active = fields.Boolean(string='Active', default=True)

class CustomChatbotMessage(models.Model):
    _name = 'custom_chatbot.message'
    _description = 'Custom Chatbot Message'
    _order = 'create_date asc'

    conversation_id = fields.Many2one('custom_chatbot.conversation', string='Conversation', required=True)
    message_type = fields.Selection([
        ('user', 'User'),
        ('bot', 'Bot')
    ], string='Type', required=True)
    content = fields.Text(string='Message Content', required=True)
    create_date = fields.Datetime(string='Date', default=fields.Datetime.now)