from ollama import Client

client = Client(host="http://localhost:11434")

def generate_llm_response(messages):
    response = client.chat(
        model="phi3:mini",
        messages=messages,
        options={
        "temperature": 0.2,
        "num_predict": 800
    }
    )
    return response["message"]["content"]