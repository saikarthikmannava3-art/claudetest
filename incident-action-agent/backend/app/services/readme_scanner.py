"""
README Scanner Service - Scans GitHub READMEs and syncs to Confluence
"""
import httpx
import base64
from typing import Optional, Dict, List
import markdown
import re


class ReadmeScanner:
    """Service for scanning README files from GitHub and syncing to Confluence"""

    def __init__(self, github_token: str, confluence_url: str, confluence_token: str, confluence_email: str):
        self.github_token = github_token
        self.confluence_url = confluence_url
        self.confluence_token = confluence_token
        self.confluence_email = confluence_email

    async def fetch_readme(
        self,
        org: str,
        repo: str,
        branch: str = "main"
    ) -> Optional[Dict[str, str]]:
        """
        Fetch README file from GitHub repository

        Args:
            org: GitHub organization name
            repo: Repository name
            branch: Branch to scan (default: main)

        Returns:
            Dict with 'content' (markdown) and 'html' (converted HTML)
        """
        headers = {
            "Authorization": f"token {self.github_token}",
            "Accept": "application/vnd.github.v3+json"
        }

        # Try different README file names
        readme_files = ["README.md", "readme.md", "Readme.md", "README.MD"]

        async with httpx.AsyncClient(timeout=30.0) as client:
            for readme_name in readme_files:
                try:
                    # Fetch README from specific branch
                    url = f"https://api.github.com/repos/{org}/{repo}/contents/{readme_name}?ref={branch}"
                    response = await client.get(url, headers=headers)

                    if response.status_code == 200:
                        data = response.json()

                        # Decode base64 content
                        content_b64 = data.get("content", "")
                        content_markdown = base64.b64decode(content_b64).decode('utf-8')

                        # Convert markdown to HTML for Confluence
                        content_html = self._markdown_to_confluence_html(content_markdown)

                        return {
                            "content": content_markdown,
                            "html": content_html,
                            "path": data.get("path"),
                            "sha": data.get("sha"),
                            "url": data.get("html_url"),
                            "branch": branch
                        }
                except Exception as e:
                    # Try next README filename
                    continue

        return None

    def _markdown_to_confluence_html(self, markdown_content: str) -> str:
        """
        Convert Markdown to Confluence-compatible HTML

        Args:
            markdown_content: Markdown text

        Returns:
            Confluence-compatible HTML
        """
        # Convert markdown to HTML
        html = markdown.markdown(
            markdown_content,
            extensions=['fenced_code', 'tables', 'nl2br']
        )

        # Add Confluence-specific formatting
        # Replace code blocks with Confluence code macro
        html = re.sub(
            r'<pre><code class="language-(\w+)">(.*?)</code></pre>',
            r'<ac:structured-macro ac:name="code"><ac:parameter ac:name="language">\1</ac:parameter><ac:plain-text-body><![CDATA[\2]]></ac:plain-text-body></ac:structured-macro>',
            html,
            flags=re.DOTALL
        )

        # Replace simple code blocks
        html = re.sub(
            r'<pre><code>(.*?)</code></pre>',
            r'<ac:structured-macro ac:name="code"><ac:plain-text-body><![CDATA[\1]]></ac:plain-text-body></ac:structured-macro>',
            html,
            flags=re.DOTALL
        )

        return html

    async def update_confluence_page(
        self,
        space_key: str,
        page_title: str,
        content: str,
        parent_page_id: Optional[str] = None
    ) -> Dict[str, any]:
        """
        Update or create Confluence page with README content

        Args:
            space_key: Confluence space key (e.g., "AIML")
            page_title: Title of the page
            content: HTML content to update
            parent_page_id: Optional parent page ID

        Returns:
            Response from Confluence API
        """
        headers = self._get_confluence_headers()

        async with httpx.AsyncClient(timeout=30.0) as client:
            # Check if page already exists
            search_url = f"{self.confluence_url}/rest/api/content"
            search_params = {
                "spaceKey": space_key,
                "title": page_title,
                "expand": "version"
            }

            search_response = await client.get(search_url, headers=headers, params=search_params)

            if search_response.status_code == 200:
                results = search_response.json().get("results", [])

                if results:
                    # Page exists - update it
                    page = results[0]
                    page_id = page["id"]
                    current_version = page["version"]["number"]

                    update_url = f"{self.confluence_url}/rest/api/content/{page_id}"
                    update_data = {
                        "version": {"number": current_version + 1},
                        "title": page_title,
                        "type": "page",
                        "body": {
                            "storage": {
                                "value": content,
                                "representation": "storage"
                            }
                        }
                    }

                    response = await client.put(update_url, headers=headers, json=update_data)
                    return {
                        "success": True,
                        "action": "updated",
                        "page_id": page_id,
                        "url": f"{self.confluence_url}/pages/viewpage.action?pageId={page_id}"
                    }

            # Page doesn't exist - create new page
            create_data = {
                "type": "page",
                "title": page_title,
                "space": {"key": space_key},
                "body": {
                    "storage": {
                        "value": content,
                        "representation": "storage"
                    }
                }
            }

            if parent_page_id:
                create_data["ancestors"] = [{"id": parent_page_id}]

            response = await client.post(search_url, headers=headers, json=create_data)

            if response.status_code in [200, 201]:
                result = response.json()
                return {
                    "success": True,
                    "action": "created",
                    "page_id": result["id"],
                    "url": f"{self.confluence_url}/pages/viewpage.action?pageId={result['id']}"
                }
            else:
                return {
                    "success": False,
                    "error": response.text
                }

    def _get_confluence_headers(self) -> Dict[str, str]:
        """Generate Confluence authentication headers"""
        auth_string = f"{self.confluence_email}:{self.confluence_token}"
        auth_bytes = auth_string.encode('ascii')
        auth_base64 = base64.b64encode(auth_bytes).decode('ascii')

        return {
            "Authorization": f"Basic {auth_base64}",
            "Content-Type": "application/json",
            "Accept": "application/json"
        }

    async def sync_readme_to_confluence(
        self,
        org: str,
        repo: str,
        branch: str,
        space_key: str,
        page_title: Optional[str] = None,
        parent_page_id: Optional[str] = None
    ) -> Dict[str, any]:
        """
        Complete workflow: Fetch README from GitHub and sync to Confluence

        Args:
            org: GitHub organization
            repo: Repository name
            branch: Branch to scan
            space_key: Confluence space key
            page_title: Confluence page title (defaults to repo name)
            parent_page_id: Optional parent page ID

        Returns:
            Dict with success status and details
        """
        # Fetch README from GitHub
        readme_data = await self.fetch_readme(org, repo, branch)

        if not readme_data:
            return {
                "success": False,
                "error": f"README not found in {org}/{repo} on branch {branch}"
            }

        # Use repo name as page title if not provided
        if not page_title:
            page_title = f"{repo} - Documentation"

        # Add metadata header to Confluence page
        confluence_content = f"""
        <ac:structured-macro ac:name="info">
            <ac:rich-text-body>
                <p><strong>Auto-synced from GitHub</strong></p>
                <p>Repository: <a href="https://github.com/{org}/{repo}">{org}/{repo}</a></p>
                <p>Branch: {branch}</p>
                <p>Last synced: {self._get_current_timestamp()}</p>
            </ac:rich-text-body>
        </ac:structured-macro>
        <hr/>
        {readme_data['html']}
        """

        # Update Confluence page
        result = await self.update_confluence_page(
            space_key=space_key,
            page_title=page_title,
            content=confluence_content,
            parent_page_id=parent_page_id
        )

        if result.get("success"):
            result["readme_url"] = readme_data["url"]
            result["branch"] = branch

        return result

    def _get_current_timestamp(self) -> str:
        """Get current timestamp in readable format"""
        from datetime import datetime
        return datetime.now().strftime("%Y-%m-%d %H:%M:%S UTC")
