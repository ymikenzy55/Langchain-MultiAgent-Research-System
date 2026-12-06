from langchain_core.prompts import ChatPromptTemplate
from langchain_groq import ChatGroq
from langchain_core.output_parsers import StrOutputParser
from src.tools.tools import web_search, scrape_webpage
from dotenv import load_dotenv

load_dotenv(override=True)

import os
print(f"GROQ_API_KEY loaded: {bool(os.getenv('GROQ_API_KEY'))} | key starts with: {os.getenv('GROQ_API_KEY', '')[:10]}...")

llm = ChatGroq(model="openai/gpt-oss-120b", temperature=0)

def build_search_agent():
    """Build a simple chain that calls the web_search tool"""
    def search_wrapper(input_text):
        # Call the web_search tool directly
        result = web_search.invoke(input_text)
        return {"output": result}
    return search_wrapper

def build_reader_agent():
    """Build a simple chain that calls the scrape_webpage tool"""
    def scrape_wrapper(input_text):
        # Extract URL from the input and call scrape_webpage
        import re
        # Find URL in the input
        urls = re.findall(r'https?://[^\s]+', input_text)
        if urls:
            result = scrape_webpage.invoke(urls[0])
        else:
            result = "No URL found in input"
        return {"output": result}
    return scrape_wrapper

#writer chain

writer_prompt = ChatPromptTemplate.from_messages([
    ("system", "You are an expert researcher writer. Write clear, structured and insightful reports in PLAIN TEXT format without any markdown, asterisks, or special formatting. Use simple paragraph breaks and natural language only."),
    ("human", """Write a detailed research report on the topic below in plain text format (no markdown, no special characters). 

    Topic: {topic}

    Research Gathered:
    {research}

    Structure the report with clear sections:
    
    Introduction
    Write 2-3 paragraphs introducing the topic.
    
    Key Findings
    Present at least 3 well-explained points. Number them as 1, 2, 3 etc.
    
    Conclusion
    Summarize the main insights in 2-3 paragraphs.
    
    Sources
    List all URLs found in the research.

    Important: Write in plain text only. Do not use markdown formatting, asterisks, or special symbols. Just clear, readable paragraphs."""),
])

writer_chain = writer_prompt | llm | StrOutputParser()

critic_prompt = ChatPromptTemplate.from_messages([
    ("system", "You are an expert researcher and content critic. Evaluate the quality of the research report in PLAIN TEXT format without markdown or special formatting."),
    ("human", """Evaluate the following research report and provide feedback in plain text (no markdown):

    Report:
    {report}

    Provide clear feedback on:
    
    Factual Accuracy
    Assess the accuracy and reliability of information.
    
    Clarity and Structure
    Evaluate how well organized and readable the report is.
    
    Completeness of Findings
    Determine if all important aspects are covered.
    
    Suggestions for Improvement
    Provide specific, actionable recommendations.

    Write your evaluation in plain text without markdown formatting.""")
])
critic_chain = critic_prompt | llm | StrOutputParser()
