{
    'name': 'Custom AI Chatbot',
    'version': '18.0.1.0.0',
    'category': 'Tools',
    'summary': 'AI-powered chatbot using Google AI Studio API',
    'description': """
        Custom chatbot integration with Google AI Studio API for Odoo 18
        Provides intelligent conversation capabilities
    """,
    'author': 'Raja Shahryar Shabeer',
    'website': 'www.fidsor.com',
    'depends': ['base', 'web', 'website'],
    'data': [
        'security/ir.model.access.csv',
        #'views/chatbot_templates.xml',
        'views/chatbot_views.xml',

    ],
    'demo': [],
    'installable': True,
    'application': True,
    'auto_install': False,
    'assets': {
        'web.assets_backend': [  # For admin interface
            'custom_chatbot/static/src/js/chatbot.js',
            'custom_chatbot/static/src/css/chatbot.css',
        ],
        'web.assets_frontend': [  # For website
            'custom_chatbot/static/src/js/chatbot.js',
            'custom_chatbot/static/src/css/chatbot.css',
        ],
    },
}