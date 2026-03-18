from ollama import Client

client = Client(host="http://localhost:11434")

def generate_llm_response(messages):
    response = client.chat(
        model="phi3:mini",
        messages=messages,
        format="json",
        options={
            "temperature": 0.2,
            "num_predict": 4096
        }
    )
    return response["message"]["content"]