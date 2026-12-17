
import os
from groq import Groq

client = Groq(
 api_key=os.environ.get("GROQ_API_KEY")
)
question = input("Ask AI anything: ")
response = client.chat.completions.create(
 model="openai/gpt-oss-20b",
 messages=[
 {
 "role": "user",
 "content": question
 }
 ]
)
print(response.choices[0].message.content)
