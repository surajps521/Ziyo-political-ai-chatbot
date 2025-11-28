from flask import Flask, render_template, request, jsonify
import requests
import os

app = Flask(__name__)

API_KEY = os.getenv("PERPLEXITY_API_KEY")
if not API_KEY:
    raise ValueError("PERPLEXITY_API_KEY environment variable is not set")

API_URL = "https://api.perplexity.ai/chat/completions"
MODEL = "sonar"

def get_political_response(user_input):
    """
    Get a response from the chatbot regarding political issues using Perplexity API.
    
    Args:
        user_input (str): The user's question or statement about political issues
        
    Returns:
        str: The chatbot's response
    """
    try:
        system_prompt = "You are a neutral political news commentator. Provide balanced, factual responses about political issues in 2-3 sentences."
        
        headers = {
            "Authorization": f"Bearer {API_KEY}",
            "Content-Type": "application/json"
        }
        
        payload = {
            "model": MODEL,
            "messages": [
                {
                    "role": "system",
                    "content": system_prompt
                },
                {
                    "role": "user",
                    "content": user_input
                }
            ],
            "temperature": 0.7,
            "max_tokens": 500
        }
        
        response = requests.post(API_URL, json=payload, headers=headers, timeout=30)
        
        if response.status_code != 200:
            error_detail = response.text
            return f"Error: API returned status {response.status_code}. Please verify your API key is valid."
        
        data = response.json()
        bot_response = data['choices'][0]['message']['content']
        return bot_response
    except requests.exceptions.Timeout:
        return "Error: Request timeout. Please try again."
    except requests.exceptions.ConnectionError:
        return "Error: Connection failed. Please check your internet connection."
    except requests.exceptions.RequestException as e:
        return f"Error: API request failed. {str(e)}"
    except KeyError as e:
        return f"Error: Unexpected response format from API. {str(e)}"
    except Exception as e:
        return f"Error: {str(e)}"

@app.route('/')
def home():
    """Render the home page."""
    return render_template('home.html')

@app.route('/chat')
def chat_page():
    """Render the chat page."""
    return render_template('index.html')

@app.route('/api/chat', methods=['POST'])
def chat():
    """Handle chat requests."""
    try:
        data = request.json
        user_message = data.get('message', '').strip()
        
        if not user_message:
            return jsonify({'error': 'Message cannot be empty'}), 400
        
        # Get response from the chatbot
        bot_response = get_political_response(user_message)
        
        return jsonify({
            'user_message': user_message,
            'bot_response': bot_response
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/health', methods=['GET'])
def health():
    """Health check endpoint."""
    return jsonify({'status': 'ok', 'message': 'Chatbot is running'})

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
