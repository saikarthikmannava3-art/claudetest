"""
Code Architecture Scanner
Analyzes repository structure, dependencies, and architecture patterns
"""

from typing import List, Dict, Optional
import httpx
import base64
import re
from collections import defaultdict, Counter


class CodeArchitectureScanner:
    """Scans and analyzes code architecture"""

    def __init__(self, github_token: str):
        self.github_token = github_token
        self.headers = {
            "Authorization": f"Bearer {github_token}",
            "Accept": "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28"
        }

    async def analyze_repository(self, org: str, repo: str, branch: str = "main") -> Dict:
        """Comprehensive architecture analysis"""

        # Get repository tree
        tree_data = await self.get_repo_tree(org, repo, branch)

        # Analyze different aspects
        file_structure = self.analyze_file_structure(tree_data)
        tech_stack = await self.detect_tech_stack(org, repo, branch, tree_data)
        dependencies = await self.analyze_dependencies(org, repo, branch)
        complexity = self.calculate_complexity(tree_data)

        return {
            "success": True,
            "repo": f"{org}/{repo}",
            "branch": branch,
            "file_structure": file_structure,
            "tech_stack": tech_stack,
            "dependencies": dependencies,
            "complexity": complexity,
            "scanned_at": "now"
        }

    async def get_repo_tree(self, org: str, repo: str, branch: str) -> List[Dict]:
        """Get full repository file tree"""
        async with httpx.AsyncClient(timeout=60.0) as client:
            # Get default branch SHA
            branch_response = await client.get(
                f"https://api.github.com/repos/{org}/{repo}/git/ref/heads/{branch}",
                headers=self.headers
            )

            if branch_response.status_code != 200:
                return []

            sha = branch_response.json()["object"]["sha"]

            # Get tree (recursive)
            tree_response = await client.get(
                f"https://api.github.com/repos/{org}/{repo}/git/trees/{sha}?recursive=1",
                headers=self.headers
            )

            if tree_response.status_code != 200:
                return []

            return tree_response.json().get("tree", [])

    def analyze_file_structure(self, tree: List[Dict]) -> Dict:
        """Analyze file and folder structure"""
        folders = defaultdict(int)
        file_types = Counter()
        total_files = 0
        total_size = 0

        for item in tree:
            path = item.get("path", "")
            item_type = item.get("type")
            size = item.get("size", 0)

            if item_type == "blob":  # File
                total_files += 1
                total_size += size

                # Extract file extension
                if "." in path:
                    ext = path.rsplit(".", 1)[-1].lower()
                    file_types[ext] += 1

                # Count files per folder
                if "/" in path:
                    folder = path.rsplit("/", 1)[0]
                    folders[folder] += 1

        # Top folders by file count
        top_folders = sorted(folders.items(), key=lambda x: x[1], reverse=True)[:10]

        # Top file types
        top_file_types = dict(file_types.most_common(10))

        return {
            "total_files": total_files,
            "total_size_bytes": total_size,
            "total_size_mb": round(total_size / (1024 * 1024), 2),
            "file_types": top_file_types,
            "top_folders": [{"path": folder, "files": count} for folder, count in top_folders],
            "folder_count": len(folders)
        }

    async def detect_tech_stack(self, org: str, repo: str, branch: str, tree: List[Dict]) -> Dict:
        """Detect technology stack from files"""
        tech_indicators = {
            "frontend": {
                "React": ["jsx", "tsx", "package.json contains react"],
                "Vue": ["vue", "package.json contains vue"],
                "Angular": ["ts", "angular.json"],
                "Svelte": ["svelte"],
                "Next.js": ["next.config"],
                "Vite": ["vite.config"]
            },
            "backend": {
                "Node.js": ["js", "ts", "package.json"],
                "Python": ["py", "requirements.txt", "setup.py", "pyproject.toml"],
                "Java": ["java", "pom.xml", "build.gradle"],
                "Go": ["go", "go.mod"],
                "Ruby": ["rb", "Gemfile"],
                "Rust": ["rs", "Cargo.toml"],
                "PHP": ["php", "composer.json"]
            },
            "database": {
                "PostgreSQL": ["sql", ".pgsql"],
                "MySQL": ["sql", ".mysql"],
                "MongoDB": ["package.json contains mongodb"],
                "Redis": ["package.json contains redis"]
            },
            "infrastructure": {
                "Docker": ["Dockerfile", "docker-compose"],
                "Kubernetes": ["yaml in k8s", "deployment.yaml"],
                "Terraform": ["tf"],
                "GitHub Actions": [".github/workflows"]
            }
        }

        detected_stack = defaultdict(list)
        file_paths = [item["path"] for item in tree if item.get("type") == "blob"]

        for category, techs in tech_indicators.items():
            for tech, indicators in techs.items():
                for indicator in indicators:
                    # Check file extensions
                    if any(path.endswith(f".{indicator}") for path in file_paths):
                        detected_stack[category].append(tech)
                        break
                    # Check specific files
                    if any(indicator in path for path in file_paths):
                        detected_stack[category].append(tech)
                        break

        return dict(detected_stack)

    async def analyze_dependencies(self, org: str, repo: str, branch: str) -> Dict:
        """Analyze dependencies from package files"""
        dependencies = {
            "npm": await self.get_npm_dependencies(org, repo, branch),
            "python": await self.get_python_dependencies(org, repo, branch),
            "go": await self.get_go_dependencies(org, repo, branch)
        }

        # Count total dependencies
        total = sum(
            len(deps.get("dependencies", {})) + len(deps.get("devDependencies", {}))
            for deps in dependencies.values()
            if deps
        )

        return {
            "total_count": total,
            "by_type": dependencies
        }

    async def get_npm_dependencies(self, org: str, repo: str, branch: str) -> Optional[Dict]:
        """Get npm dependencies from package.json"""
        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.get(
                    f"https://api.github.com/repos/{org}/{repo}/contents/package.json?ref={branch}",
                    headers=self.headers
                )

                if response.status_code != 200:
                    return None

                content = base64.b64decode(response.json()["content"]).decode("utf-8")
                import json
                package_data = json.loads(content)

                return {
                    "dependencies": package_data.get("dependencies", {}),
                    "devDependencies": package_data.get("devDependencies", {}),
                    "count": len(package_data.get("dependencies", {})) + len(package_data.get("devDependencies", {}))
                }
        except:
            return None

    async def get_python_dependencies(self, org: str, repo: str, branch: str) -> Optional[Dict]:
        """Get Python dependencies from requirements.txt"""
        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.get(
                    f"https://api.github.com/repos/{org}/{repo}/contents/requirements.txt?ref={branch}",
                    headers=self.headers
                )

                if response.status_code != 200:
                    return None

                content = base64.b64decode(response.json()["content"]).decode("utf-8")
                deps = [line.strip() for line in content.split("\n") if line.strip() and not line.startswith("#")]

                return {
                    "dependencies": {dep.split("==")[0] if "==" in dep else dep: "latest" for dep in deps},
                    "count": len(deps)
                }
        except:
            return None

    async def get_go_dependencies(self, org: str, repo: str, branch: str) -> Optional[Dict]:
        """Get Go dependencies from go.mod"""
        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.get(
                    f"https://api.github.com/repos/{org}/{repo}/contents/go.mod?ref={branch}",
                    headers=self.headers
                )

                if response.status_code != 200:
                    return None

                content = base64.b64decode(response.json()["content"]).decode("utf-8")

                # Parse go.mod (simple version)
                deps = {}
                for line in content.split("\n"):
                    if line.strip().startswith("require"):
                        continue
                    match = re.match(r'\s+([^\s]+)\s+v([^\s]+)', line)
                    if match:
                        deps[match.group(1)] = match.group(2)

                return {
                    "dependencies": deps,
                    "count": len(deps)
                }
        except:
            return None

    def calculate_complexity(self, tree: List[Dict]) -> Dict:
        """Calculate code complexity metrics"""
        code_files = [
            item for item in tree
            if item.get("type") == "blob" and
            any(item["path"].endswith(ext) for ext in [".js", ".ts", ".py", ".java", ".go", ".rb", ".php"])
        ]

        total_code_size = sum(item.get("size", 0) for item in code_files)

        # Directory depth
        max_depth = max((item["path"].count("/") for item in tree), default=0)

        # Complexity score (0-100)
        # Based on: number of files, total size, directory depth
        file_score = min(len(code_files) / 100, 1) * 30
        size_score = min(total_code_size / (5 * 1024 * 1024), 1) * 40  # 5MB baseline
        depth_score = min(max_depth / 10, 1) * 30

        complexity_score = round(file_score + size_score + depth_score)

        if complexity_score < 30:
            complexity_level = "Simple"
        elif complexity_score < 60:
            complexity_level = "Moderate"
        elif complexity_score < 80:
            complexity_level = "Complex"
        else:
            complexity_level = "Very Complex"

        return {
            "code_files": len(code_files),
            "code_size_mb": round(total_code_size / (1024 * 1024), 2),
            "max_directory_depth": max_depth,
            "complexity_score": complexity_score,
            "complexity_level": complexity_level
        }
