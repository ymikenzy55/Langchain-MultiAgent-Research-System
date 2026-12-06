from langchain.tools import tool
import requests
import os
from dotenv import load_dotenv
from tavily import TavilyClient
from rich import print
from bs4 import BeautifulSoup
from readability import Document
import trafilatura
import re

load_dotenv(override=True)

tavily = TavilyClient(api_key=os.getenv("TAVILY_API_KEY"))

@tool
def web_search(query : str) -> str:
    """Search the web for recent and reliable information on a topic . Returns Titles, Urls"""
    results = tavily.search(query=query, max_results=5)
    
    out = []

    for r in results['results']:
        out.append(
            f"Title: {r['title']}\nURL: {r['url']}\nSnippet: {r['content'][:300]}\n"
        )

    return "\n----\n".join(out)

@tool
def scrape_webpage(url: str) -> str:
    """Scrapes the content of a webpage and returns the main article text."""
    try:
        # Use trafilatura to extract the main content
        downloaded = trafilatura.fetch_url(url)
        if downloaded is None:
            return "Failed to download the webpage."
        
        # Extract the main content
        content = trafilatura.extract(downloaded, include_comments=False, include_tables=False)
        
        if content is None or len(content.strip()) < 10:
            return "No substantial content found on the page."
        
        # Clean up the content
        content = re.sub(r'\s+', ' ', content).strip()
        
        return content[:8000]  # Limit to first 8000 characters
    
    except Exception as e:
        return f"An error occurred while scraping the webpage: {str(e)}"

