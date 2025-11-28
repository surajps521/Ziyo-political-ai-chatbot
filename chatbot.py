import requests
import os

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

def main():
    """Main function to run the chatbot."""
    print("=" * 60)
    print("Political News Chatbot")
    print("=" * 60)
    print("Ask me about current political issues and events.")
    print("Type 'quit' or 'exit' to end the conversation.\n")
    
    while True:
        user_input = input("You: ").strip()
        
        if user_input.lower() in ['quit', 'exit', 'q']:
            print("Chatbot: Thank you for chatting! Goodbye!")
            break
        
        if not user_input:
            print("Chatbot: Please ask a question about political issues.\n")
            continue
        
        print("\nChatbot: ", end="")
        response = get_political_response(user_input)
        print(response)
        print()

if __name__ == "__main__":
    main()
