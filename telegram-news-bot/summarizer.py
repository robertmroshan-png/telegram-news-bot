import logging
from anthropic import Anthropic
from config import Config

logger = logging.getLogger(__name__)
client = Anthropic()

class NewsSummarizer:
    @staticmethod
    def summarize_headline(headline, original_summary=''):
        if not Config.ENABLE_SUMMARIZATION or not Config.ANTHROPIC_API_KEY:
            return headline[:100] if not original_summary else original_summary

        try:
            prompt = f"""Summarize this news headline in 2-3 simple sentences, suitable for someone reading before sleep.
            Use simple English, no jargon. Include why it matters in one line.

            Headline: {headline}
            Original summary: {original_summary}

            Provide ONLY the summary, nothing else."""

            message = client.messages.create(
                model="claude-3-5-sonnet-20241022",
                max_tokens=100,
                messages=[
                    {"role": "user", "content": prompt}
                ]
            )
            return message.content[0].text
        except Exception as e:
            logger.error(f"Error summarizing: {e}")
            return headline[:100] if not original_summary else original_summary

    @staticmethod
    def summarize_multiple(articles):
        summaries = {}
        for i, article in enumerate(articles):
            summaries[i] = NewsSummarizer.summarize_headline(article['headline'], article.get('summary', ''))
        return summaries
