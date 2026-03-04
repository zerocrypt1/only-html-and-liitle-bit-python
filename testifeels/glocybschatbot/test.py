


import gradio as gr
import google.generativeai as genai
from google.colab import userdata
import json
from datetime import datetime
import webbrowser
import re
import time

# Get API key from Colab secrets
try:
    GOOGLE_API_KEY = userdata.get('GOOGLE_API_KEY')
    if not GOOGLE_API_KEY:
        raise ValueError("Please add GOOGLE_API_KEY to Colab secrets")
    print("✅ API Key loaded successfully from Colab secrets")
except Exception as e:
    print(f"❌ Error getting API key: {e}")
    print("📋 Instructions:")
    print("1. Click the 🔑 key icon in the left sidebar")
    print("2. Add a new secret with name: GOOGLE_API_KEY")
    print("3. Paste your Google Gemini API key as the value")
    print("4. Re-run this cell")
    API_KEY = None

class GlocybsChatbot:
    def __init__(self):
        self.setup_api()
        self.chat_history = []
        
        # GLOCYBS Company Information
        self.glocybs_info = {
            "company_name": "GLOCYBS",
            "tagline": "Where AI Thinks, Quantum Acts, and You Stay Secure",
            "founded": "2021",
            "founder": "Shivansh Mishra",
            "location": "Ghaziabad, India",
            "services": [
                "Cybersecurity Solutions",
                "AI & Machine Learning",
                "Blockchain Development", 
                "Quantum Computing Research",
                "IT Security Services",
                "Phishing Detection Systems",
                "Natural Language Processing",
                "Quantum Algorithm Development"
            ],
            "website": "www.glocybs.com",
            "specializations": [
                "Ethical Hacking",
                "Quantum Computing Innovation",
                "AI & ML Enthusiast",
                "Rust & Go Development",
                "Solidity Development",
                "Portfolio Optimization Algorithms",
                "Real-time Phishing Detection"
            ]
        }
        
        # Allowed topics for the chatbot
        self.allowed_topics = [
            "cybersecurity", "cyber security", "security", "hacking", "ethical hacking",
            "artificial intelligence", "ai", "machine learning", "ml", "deep learning",
            "blockchain", "cryptocurrency", "smart contracts", "solidity", "defi",
            "quantum computing", "quantum", "quantum algorithms", "quantum cryptography",
            "glocybs", "shivansh mishra", "phishing", "malware", "encryption",
            "penetration testing", "vulnerability", "firewall", "intrusion detection",
            "neural networks", "computer vision", "nlp", "natural language processing",
            "web3", "crypto", "bitcoin", "ethereum", "consensus", "mining",
            "qubits", "superposition", "entanglement", "quantum supremacy", "founder",
            "company", "services", "location", "ghaziabad"
        ]

    def setup_api(self):
        """Initialize Gemini API"""
        try:
            if not API_KEY:
                self.api_connected = False
                self.api_status = "❌ API Key not found in Colab secrets"
                return
            
            genai.configure(api_key=API_KEY)
            self.model = genai.GenerativeModel('gemini-pro')
            
            # Test API connection
            test_response = self.model.generate_content("Hello, test connection")
            self.api_connected = True
            self.api_status = "✅ Gemini API Connected Successfully!"
            print(self.api_status)
            
        except Exception as e:
            self.api_connected = False
            self.api_status = f"❌ API Connection Failed: {str(e)}"
            print(self.api_status)

    def is_topic_allowed(self, message):
        """Check if the message is related to allowed topics"""
        message_lower = message.lower()
        return any(topic in message_lower for topic in self.allowed_topics)

    def create_glocybs_prompt(self, user_message):
        """Create a specialized prompt for GLOCYBS responses"""
        base_prompt = f"""
You are an AI assistant representing GLOCYBS, a cybersecurity company founded by Shivansh Mishra in 2021, based in Ghaziabad, India.

Company Information:
- Company: GLOCYBS
- Tagline: "Where AI Thinks, Quantum Acts, and You Stay Secure"
- Founded: 2021 by Shivansh Mishra
- Location: Ghaziabad, India  
- Website: www.glocybs.com
- Services: Cybersecurity Solutions, AI/ML, Blockchain Development, Quantum Computing, IT Security
- Specialties: Ethical Hacking, Phishing Detection, Quantum Algorithms, Smart Contracts, Real-time Security

IMPORTANT RESTRICTIONS:
- Only answer questions related to: Cybersecurity, AI/Machine Learning, Blockchain, Quantum Computing, and GLOCYBS company information
- If asked about unrelated topics, politely redirect to our specialization areas
- Always respond as a GLOCYBS representative
- Provide technical, accurate, and helpful information
- Mention GLOCYBS expertise and services when relevant
- Be professional and knowledgeable

User Question: {user_message}

Please provide a comprehensive response as a GLOCYBS AI assistant, focusing on our expertise in cybersecurity, AI, blockchain, and quantum computing:
        """
        return base_prompt

    def get_company_info(self):
        """Return formatted company information"""
        return f"""
🏢 **GLOCYBS Company Information**

**🎯 Mission:** {self.glocybs_info['tagline']}

**📍 Location:** {self.glocybs_info['location']}
**👨‍💼 Founder:** {self.glocybs_info['founder']}  
**📅 Founded:** {self.glocybs_info['founded']}
**🌐 Website:** {self.glocybs_info['website']}

**🔐 Our Services:**
• Cybersecurity Solutions & Consulting
• AI & Machine Learning Development
• Blockchain & Smart Contract Development
• Quantum Computing Research & Applications
• IT Security Services & Auditing
• Phishing Detection Systems
• Natural Language Processing Solutions

**🎯 Our Specializations:**
• Ethical Hacking & Penetration Testing
• Quantum Computing Innovation
• Real-time Phishing Detection
• Portfolio Optimization Algorithms
• Rust & Go Development
• Solidity Smart Contract Development
• Advanced Security Solutions

**💡 Why Choose GLOCYBS?**
We combine cutting-edge technologies like AI, Quantum Computing, and Blockchain to provide comprehensive cybersecurity solutions that keep you ahead of emerging threats.
        """

    def process_message(self, message, history):
        """Process user message and return response"""
        if not message.strip():
            return history, ""
        
        # Add user message to history
        history = history or []
        history.append([message, None])
        
        try:
            if not self.api_connected:
                error_response = f"""
❌ **API Connection Error**

{self.api_status}

Please ensure:
1. You have added GOOGLE_API_KEY to Colab secrets
2. Your API key is valid and has Gemini API access
3. You have internet connection

**To set up API key:**
1. Click the 🔑 key icon in left sidebar of Colab
2. Add secret name: `GOOGLE_API_KEY`
3. Add your Google Gemini API key as value
4. Restart the application
                """
                history[-1][1] = error_response
                return history, ""
            
            # Check if topic is allowed
            if not self.is_topic_allowed(message):
                restricted_response = f"""
🤖 **GLOCYBS AI Assistant** - Topic Restriction

I'm specialized in helping with questions about:

🔐 **Cybersecurity & Ethical Hacking**
🤖 **Artificial Intelligence & Machine Learning**  
⛓️ **Blockchain Technology & Smart Contracts**
⚛️ **Quantum Computing & Quantum Algorithms**
🏢 **GLOCYBS Company Information**

Please ask questions related to these topics. How can I help you with cybersecurity, AI, blockchain, quantum computing, or information about GLOCYBS?

**Founded by Shivansh Mishra in 2021, GLOCYBS is your trusted partner in cybersecurity and emerging technologies.**
                """
                history[-1][1] = restricted_response
                return history, ""
            
            # Create GLOCYBS-specific prompt
            prompt = self.create_glocybs_prompt(message)
            
            # Get response from Gemini
            response = self.model.generate_content(prompt)
            
            # Format response with GLOCYBS branding
            formatted_response = f"""
{response.text}

---
💡 **This response is provided by GLOCYBS** - Where AI Thinks, Quantum Acts, and You Stay Secure!
🌐 Visit us: www.glocybs.com | 📍 Ghaziabad, India | Founded by Shivansh Mishra (2021)
            """
            
            history[-1][1] = formatted_response
            
            # Store in chat history
            self.chat_history.append({
                'user': message,
                'glocybs': response.text,
                'timestamp': datetime.now().isoformat()
            })
            
        except Exception as e:
            error_msg = f"""
❌ **Error Processing Request**

**Error Details:** {str(e)}

**Possible Solutions:**
1. Check your internet connection
2. Verify your API key is correct
3. Try rephrasing your question
4. Ensure your question is about cybersecurity, AI, blockchain, or quantum computing

**Need Help?** Visit www.glocybs.com for more information about our services.
            """
            history[-1][1] = error_msg
        
        return history, ""

    def get_sample_questions(self):
        """Return sample questions users can ask"""
        return """
📋 **Sample Questions You Can Ask:**

**🔐 Cybersecurity:**
• "What are the latest cybersecurity threats in 2025?"
• "How does GLOCYBS help with phishing detection?"
• "Explain ethical hacking techniques and methodologies"
• "What security services does GLOCYBS provide?"

**🤖 AI & Machine Learning:**
• "What AI services does GLOCYBS offer?"
• "How does machine learning help in cybersecurity?"
• "Tell me about natural language processing applications"
• "How does AI improve threat detection?"

**⛓️ Blockchain:**
• "What blockchain solutions does GLOCYBS provide?"
• "Explain smart contract security best practices"
• "How does DeFi work and what are the risks?"
• "Tell me about Solidity development"

**⚛️ Quantum Computing:**
• "What is quantum computing's role in cybersecurity?"
• "Tell me about quantum algorithms and applications"
• "How does GLOCYBS use quantum technology?"
• "Explain quantum cryptography"

**🏢 Company Information:**
• "Who founded GLOCYBS and when?"
• "What services does GLOCYBS offer?"
• "Where is GLOCYBS located?"
• "Tell me about Shivansh Mishra"
        """

    def clear_chat(self):
        """Clear chat history"""
        self.chat_history = []
        return None, ""

# Initialize the chatbot
print("🚀 Initializing GLOCYBS AI Chatbot...")
chatbot = GlocybsChatbot()

# Custom CSS for modern UI
custom_css = """
#chatbot {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 15px;
}

.message {
    padding: 10px;
    margin: 5px;
    border-radius: 10px;
    box-shadow: 0 2px 5px rgba(0,0,0,0.1);
}

.user-message {
    background: linear-gradient(135deg, #74b9ff, #0984e3);
    color: white;
    margin-left: 20%;
}

.bot-message {
    background: linear-gradient(135deg, #a8e6cf, #7fcdcd);
    color: #2d3436;
    margin-right: 20%;
}

#title {
    background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
    color: white;
    text-align: center;
    padding: 20px;
    border-radius: 15px;
    margin-bottom: 20px;
    box-shadow: 0 4px 15px rgba(0,0,0,0.2);
}

.gradio-container {
    background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
    font-family: 'Arial', sans-serif;
}
"""

# Create Gradio interface
with gr.Blocks(css=custom_css, title="GLOCYBS AI Assistant") as demo:
    gr.HTML("""
    <div id="title">
        <h1>🔐 GLOCYBS AI Assistant 🤖</h1>
        <h2>Where AI Thinks, Quantum Acts, and You Stay Secure</h2>
        <p><strong>Specialized in:</strong> Cybersecurity • AI/ML • Blockchain • Quantum Computing</p>
        <p><strong>Founded by:</strong> Shivansh Mishra (2021) • <strong>Location:</strong> Ghaziabad, India</p>
    </div>
    """)
    
    with gr.Row():
        with gr.Column(scale=4):
            chatbot_interface = gr.Chatbot(
                height=500,
                label="Chat with GLOCYBS AI Assistant",
                elem_id="chatbot",
                avatar_images=("🧑‍💻", "🤖")
            )
            
            with gr.Row():
                msg = gr.Textbox(
                    label="Your Message",
                    placeholder="Ask me about cybersecurity, AI, blockchain, quantum computing, or GLOCYBS...",
                    lines=2,
                    scale=4
                )
                send_btn = gr.Button("Send 🚀", scale=1, variant="primary")
            
            with gr.Row():
                clear_btn = gr.Button("Clear Chat 🗑️", scale=1)
                samples_btn = gr.Button("Sample Questions 📋", scale=1)
                company_btn = gr.Button("Company Info 🏢", scale=1)
        
        with gr.Column(scale=1):
            gr.HTML(f"""
            <div style="background: linear-gradient(135deg, #667eea, #764ba2); color: white; padding: 15px; border-radius: 10px; margin-bottom: 10px;">
                <h3>🌐 Quick Links</h3>
                <p><a href="https://www.glocybs.com" target="_blank" style="color: #fff;">Visit GLOCYBS Website</a></p>
                <p><strong>Status:</strong> {chatbot.api_status}</p>
            </div>
            """)
            
            gr.HTML("""
            <div style="background: #f8f9fa; padding: 15px; border-radius: 10px; margin-bottom: 10px; border-left: 4px solid #667eea;">
                <h4>🎯 Our Expertise</h4>
                <ul style="list-style-type: none; padding: 0;">
                    <li>🔐 Cybersecurity Solutions</li>
                    <li>🤖 AI & Machine Learning</li>
                    <li>⛓️ Blockchain Development</li>
                    <li>⚛️ Quantum Computing</li>
                    <li>🛡️ Ethical Hacking</li>
                    <li>🔍 Phishing Detection</li>
                </ul>
            </div>
            """)

    # Event handlers
    def handle_message(message, history):
        return chatbot.process_message(message, history)
    
    def show_samples():
        return [[None, chatbot.get_sample_questions()]], ""
    
    def show_company_info():
        return [[None, chatbot.get_company_info()]], ""
    
    def clear_and_reset():
        chatbot.clear_chat()
        return None, ""

    # Bind events
    msg.submit(handle_message, [msg, chatbot_interface], [chatbot_interface, msg])
    send_btn.click(handle_message, [msg, chatbot_interface], [chatbot_interface, msg])
    clear_btn.click(clear_and_reset, None, [chatbot_interface, msg])
    samples_btn.click(show_samples, None, [chatbot_interface, msg])
    company_btn.click(show_company_info, None, [chatbot_interface, msg])

# Launch the application
if __name__ == "__main__":
    print("\n" + "="*60)
    print("🚀 LAUNCHING GLOCYBS AI CHATBOT")
    print("="*60)
    print(f"📊 API Status: {chatbot.api_status}")
    print("🎯 Topics: Cybersecurity, AI, Blockchain, Quantum Computing")
    print("🏢 Company: GLOCYBS (Founded by Shivansh Mishra, 2021)")
    print("📍 Location: Ghaziabad, India")
    print("="*60)
    
    # Launch with public link for Colab
    demo.launch(
        share=True,  # Creates a public link
        debug=True,
        show_error=True,
        server_name="0.0.0.0",
        server_port=7860,
        inbrowser=True  # Automatically opens in browser
    )
    
    print("\n🎉 GLOCYBS AI Chatbot is now running!")
    print("📱 The interface will open automatically in your browser")
    print("🔗 A public shareable link has been generated above ⬆️")
    print("💡 Share the public link with others to let them chat with GLOCYBS AI!")