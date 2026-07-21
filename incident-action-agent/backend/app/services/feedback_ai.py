"""
AI-Powered Feedback Intelligence Service
Auto-clusters, tags, prioritizes, and recommends actions
"""

from typing import List, Dict, Optional, Set
from datetime import datetime, timedelta
from collections import defaultdict, Counter
import re
import hashlib


class FeedbackAI:
    """AI Micro-Manager for Feedback - Automates operational thinking"""

    def __init__(self):
        # Keyword patterns for auto-tagging
        self.tag_patterns = {
            'bug': [
                r'\bbug\b', r'\berror\b', r'\bcrash\b', r'\bfail\b', r'\bbroken\b',
                r'\bnot working\b', r'\bissue\b', r'\bproblem\b', r'\bglitch\b'
            ],
            'feature': [
                r'\bfeature\b', r'\badd\b', r'\bneed\b', r'\bwant\b', r'\bwish\b',
                r'\bsuggest\b', r'\bimprovement\b', r'\benhance\b', r'\bcould\b'
            ],
            'ux': [
                r'\bux\b', r'\bui\b', r'\bdesign\b', r'\blayout\b', r'\bconfusing\b',
                r'\bhard to\b', r'\bdifficult\b', r'\buser experience\b', r'\bclunky\b'
            ],
            'performance': [
                r'\bslow\b', r'\blag\b', r'\bperformance\b', r'\btimeout\b', r'\bhang\b',
                r'\bfreeze\b', r'\bunresponsive\b', r'\bloading\b'
            ],
            'data': [
                r'\bdata\b', r'\bmissing\b', r'\bincorrect\b', r'\bwrong\b', r'\binaccurate\b',
                r'\bout of sync\b', r'\bincomplete\b'
            ],
            'release': [
                r'\bafter release\b', r'\bafter deploy\b', r'\bsince update\b',
                r'\bnew version\b', r'\blatest release\b'
            ]
        }

        # Severity keywords
        self.severity_patterns = {
            'critical': [
                r'\bcritical\b', r'\bproduction down\b', r'\bblocking\b', r'\bcannot work\b',
                r'\bunable to\b', r'\bcompletely broken\b', r'\ball users\b'
            ],
            'high': [
                r'\burgent\b', r'\bmajor\b', r'\bserious\b', r'\baffecting many\b',
                r'\bfrequent\b', r'\bmultiple users\b'
            ],
            'medium': [
                r'\bannoy\b', r'\bfrustrat\b', r'\binconvenien\b', r'\boccasional\b',
                r'\bsome users\b'
            ],
            'low': [
                r'\bminor\b', r'\bsmall\b', r'\btiny\b', r'\bnice to have\b',
                r'\bpolish\b', r'\btweak\b'
            ]
        }

        # Owner team detection patterns
        self.owner_patterns = {
            'frontend': [r'\bui\b', r'\bbutton\b', r'\bpage\b', r'\bscreen\b', r'\bdisplay\b'],
            'backend': [r'\bapi\b', r'\bserver\b', r'\bresponse\b', r'\bendpoint\b', r'\bservice\b'],
            'data': [r'\bdata\b', r'\bdatabase\b', r'\bquery\b', r'\bsync\b', r'\bretrieval\b'],
            'infra': [r'\bdeployment\b', r'\bserver\b', r'\bperformance\b', r'\bscale\b']
        }

    def auto_tag(self, text: str) -> List[str]:
        """Auto-detect tags from feedback text"""
        text_lower = text.lower()
        tags = []

        for tag, patterns in self.tag_patterns.items():
            for pattern in patterns:
                if re.search(pattern, text_lower, re.IGNORECASE):
                    tags.append(tag)
                    break  # One match per tag is enough

        return list(set(tags))  # Remove duplicates

    def detect_severity(self, text: str, frequency: int = 1) -> str:
        """Auto-detect severity based on content and frequency"""
        text_lower = text.lower()

        # Check for critical keywords
        for pattern in self.severity_patterns['critical']:
            if re.search(pattern, text_lower, re.IGNORECASE):
                return 'critical'

        # High severity if high frequency
        if frequency >= 5:
            return 'high'

        # Check other severity levels
        for severity in ['high', 'medium', 'low']:
            for pattern in self.severity_patterns[severity]:
                if re.search(pattern, text_lower, re.IGNORECASE):
                    return severity

        # Default based on frequency
        if frequency >= 3:
            return 'medium'

        return 'low'

    def suggest_owner(self, text: str, tags: List[str]) -> Optional[str]:
        """Auto-suggest owner team"""
        text_lower = text.lower()

        # Score each team
        team_scores = defaultdict(int)

        for team, patterns in self.owner_patterns.items():
            for pattern in patterns:
                if re.search(pattern, text_lower, re.IGNORECASE):
                    team_scores[team] += 1

        # Tag-based hints
        if 'ux' in tags or 'ui' in text_lower:
            team_scores['frontend'] += 2
        if 'data' in tags:
            team_scores['data'] += 2
        if 'performance' in tags:
            team_scores['infra'] += 1

        # Return team with highest score
        if team_scores:
            return max(team_scores.items(), key=lambda x: x[1])[0]

        return None

    def cluster_similar(self, feedbacks: List[Dict]) -> Dict[str, List[Dict]]:
        """
        Auto-cluster similar feedback using simple text similarity
        Returns clusters with their representative feedback
        """
        clusters = defaultdict(list)

        for feedback in feedbacks:
            # Create a simple signature for clustering
            text = feedback.get('description', '') + ' ' + feedback.get('title', '')

            # Extract key terms (simple tokenization)
            key_terms = self._extract_key_terms(text)

            # Create cluster key from sorted key terms
            cluster_key = ' '.join(sorted(key_terms[:5]))  # Top 5 terms

            if not cluster_key:
                cluster_key = 'misc'

            clusters[cluster_key].append(feedback)

        return dict(clusters)

    def _extract_key_terms(self, text: str) -> List[str]:
        """Extract important terms from text"""
        # Remove common words
        stop_words = {'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
                     'of', 'with', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
                     'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'should',
                     'can', 'could', 'may', 'might', 'must', 'this', 'that', 'these', 'those'}

        # Simple tokenization
        words = re.findall(r'\b[a-z]{3,}\b', text.lower())

        # Filter stop words and get unique terms
        key_terms = [w for w in words if w not in stop_words]

        # Count frequency
        term_freq = Counter(key_terms)

        # Return top terms by frequency
        return [term for term, _ in term_freq.most_common(10)]

    def detect_duplicates(self, new_feedback: Dict, existing_feedbacks: List[Dict],
                         threshold: float = 0.7) -> List[Dict]:
        """Detect duplicate or highly similar feedback"""
        new_text = (new_feedback.get('description', '') + ' ' +
                   new_feedback.get('title', '')).lower()
        new_terms = set(self._extract_key_terms(new_text))

        if not new_terms:
            return []

        duplicates = []

        for existing in existing_feedbacks:
            existing_text = (existing.get('description', '') + ' ' +
                           existing.get('title', '')).lower()
            existing_terms = set(self._extract_key_terms(existing_text))

            if not existing_terms:
                continue

            # Calculate Jaccard similarity
            intersection = len(new_terms & existing_terms)
            union = len(new_terms | existing_terms)

            if union > 0:
                similarity = intersection / union

                if similarity >= threshold:
                    duplicates.append({
                        **existing,
                        'similarity': round(similarity * 100, 1)
                    })

        return duplicates

    def should_create_jira(self, cluster: List[Dict], threshold: int = 3) -> bool:
        """Decide if a Jira ticket should be created"""
        # Create Jira if:
        # 1. Cluster has >= threshold items
        # 2. Any item is critical
        # 3. Multiple high-severity items

        if len(cluster) >= threshold:
            return True

        severities = [f.get('severity', 'low') for f in cluster]

        if 'critical' in severities:
            return True

        if severities.count('high') >= 2:
            return True

        return False

    def generate_jira_suggestion(self, cluster: List[Dict]) -> Dict:
        """Auto-generate Jira title and description"""
        # Get most common tags
        all_tags = []
        for f in cluster:
            all_tags.extend(f.get('tags', []))
        tag_counts = Counter(all_tags)
        top_tags = [tag for tag, _ in tag_counts.most_common(2)]

        # Get severity (highest in cluster)
        severity_order = {'critical': 4, 'high': 3, 'medium': 2, 'low': 1}
        max_severity = max(
            (f.get('severity', 'low') for f in cluster),
            key=lambda s: severity_order.get(s, 0)
        )

        # Create title
        tag_prefix = f"[{top_tags[0].upper()}]" if top_tags else "[ISSUE]"

        # Extract common theme from feedback
        common_terms = self._extract_key_terms(' '.join([
            f.get('description', '') + ' ' + f.get('title', '')
            for f in cluster
        ]))

        theme = ' '.join(common_terms[:3]).title() if common_terms else "User Feedback"

        title = f"{tag_prefix} {theme}"

        # Create description
        description = f"**Auto-generated from {len(cluster)} user feedback items**\n\n"
        description += f"**Severity:** {max_severity.upper()}\n"
        description += f"**Tags:** {', '.join(top_tags)}\n\n"
        description += "**Summary:**\n"

        for i, feedback in enumerate(cluster[:5], 1):  # Top 5
            description += f"{i}. {feedback.get('description', 'No description')}\n"

        if len(cluster) > 5:
            description += f"\n...and {len(cluster) - 5} more similar reports\n"

        return {
            'title': title,
            'description': description,
            'severity': max_severity,
            'tags': top_tags,
            'feedback_count': len(cluster)
        }

    def detect_post_deployment_spike(self, feedbacks: List[Dict],
                                    deployment_time: datetime,
                                    window_hours: int = 24) -> Dict:
        """Detect if feedback spiked after deployment"""
        # Split feedback into before/after deployment
        before = []
        after = []

        for f in feedbacks:
            f_time = f.get('created_at')
            if isinstance(f_time, str):
                f_time = datetime.fromisoformat(f_time.replace('Z', '+00:00'))

            if f_time < deployment_time:
                before.append(f)
            elif f_time < deployment_time + timedelta(hours=window_hours):
                after.append(f)

        # Calculate rates
        before_count = len(before)
        after_count = len(after)

        # Detect spike (2x increase)
        spike_detected = after_count >= before_count * 2 and after_count >= 3

        return {
            'spike_detected': spike_detected,
            'before_count': before_count,
            'after_count': after_count,
            'spike_ratio': round(after_count / before_count, 2) if before_count > 0 else float('inf'),
            'window_hours': window_hours
        }

    def analyze_trends(self, feedbacks: List[Dict], days: int = 7) -> Dict:
        """Analyze feedback trends over time"""
        cutoff = datetime.now() - timedelta(days=days)

        recent_feedback = [
            f for f in feedbacks
            if self._parse_date(f.get('created_at')) >= cutoff
        ]

        # Trend analysis
        tag_counts = defaultdict(int)
        module_counts = defaultdict(int)
        severity_counts = defaultdict(int)
        daily_counts = defaultdict(int)

        for f in recent_feedback:
            # Tags
            for tag in f.get('tags', []):
                tag_counts[tag] += 1

            # Module
            module = f.get('module', 'unknown')
            module_counts[module] += 1

            # Severity
            severity = f.get('severity', 'low')
            severity_counts[severity] += 1

            # Daily
            date = self._parse_date(f.get('created_at')).date()
            daily_counts[str(date)] += 1

        return {
            'total_feedback': len(recent_feedback),
            'top_tags': dict(Counter(tag_counts).most_common(5)),
            'top_modules': dict(Counter(module_counts).most_common(5)),
            'severity_breakdown': dict(severity_counts),
            'daily_counts': dict(sorted(daily_counts.items())),
            'avg_per_day': round(len(recent_feedback) / days, 1)
        }

    def _parse_date(self, date_str) -> datetime:
        """Parse date string to datetime"""
        if isinstance(date_str, datetime):
            return date_str
        try:
            return datetime.fromisoformat(date_str.replace('Z', '+00:00'))
        except:
            return datetime.now()

    def generate_action_recommendations(self, analysis: Dict) -> List[Dict]:
        """Generate recommended next actions for admin"""
        recommendations = []

        # Check for critical items
        if analysis.get('critical_count', 0) > 0:
            recommendations.append({
                'priority': 'urgent',
                'action': 'Address Critical Issues',
                'description': f"{analysis['critical_count']} critical issues require immediate attention",
                'type': 'triage'
            })

        # Check for auto-Jira candidates
        auto_jira_count = analysis.get('auto_jira_recommendations', 0)
        if auto_jira_count > 0:
            recommendations.append({
                'priority': 'high',
                'action': 'Create Jira Tickets',
                'description': f"{auto_jira_count} clusters ready for Jira creation",
                'type': 'automation'
            })

        # Check for trending issues
        top_module = analysis.get('top_module')
        if top_module and analysis.get('top_module_count', 0) >= 5:
            recommendations.append({
                'priority': 'medium',
                'action': f'Review {top_module} Module',
                'description': f"{analysis['top_module_count']} reports about {top_module}",
                'type': 'investigation'
            })

        # Check for post-deployment spike
        if analysis.get('deployment_spike'):
            recommendations.append({
                'priority': 'urgent',
                'action': 'Investigate Recent Deployment',
                'description': 'Feedback spiked after latest deployment',
                'type': 'incident'
            })

        return recommendations


# Singleton instance
feedback_ai = FeedbackAI()
