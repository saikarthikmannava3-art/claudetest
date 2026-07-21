import { useState, useEffect } from 'react';
import {
  Box,
  FileCode,
  Package,
  Layers,
  TrendingUp,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Folder,
  FileType,
} from 'lucide-react';
import axios from 'axios';

interface ArchitectureViewProps {
  repo: string;
  branch: string;
}

interface ArchitectureData {
  file_structure: {
    total_files: number;
    total_size_mb: number;
    file_types: Record<string, number>;
    top_folders: Array<{ path: string; files: number }>;
    folder_count: number;
  };
  tech_stack: Record<string, string[]>;
  dependencies: {
    total_count: number;
    by_type: Record<string, any>;
  };
  complexity: {
    code_files: number;
    code_size_mb: number;
    max_directory_depth: number;
    complexity_score: number;
    complexity_level: string;
  };
}

export const ArchitectureView: React.FC<ArchitectureViewProps> = ({ repo, branch }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<ArchitectureData | null>(null);

  useEffect(() => {
    const fetchArchitecture = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await axios.get(
          `http://localhost:8000/api/integrations/github/architecture`,
          {
            params: {
              org: 'Sephora-US-MarTechData',
              repo,
              branch,
            },
          }
        );

        if (response.data.success) {
          setData({
            file_structure: response.data.file_structure,
            tech_stack: response.data.tech_stack,
            dependencies: response.data.dependencies,
            complexity: response.data.complexity,
          });
        }
      } catch (err: any) {
        console.error('Failed to fetch architecture:', err);
        setError('Failed to load architecture analysis');
      } finally {
        setLoading(false);
      }
    };

    if (repo && branch) {
      fetchArchitecture();
    }
  }, [repo, branch]);

  if (loading) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-12 text-center">
        <Loader2 className="w-8 h-8 animate-spin text-teams-purple mx-auto mb-4" />
        <p className="text-gray-600">Analyzing repository architecture...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-6">
        <div className="flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-600" />
          <p className="text-red-900 font-medium">{error || 'Failed to load architecture'}</p>
        </div>
      </div>
    );
  }

  const getComplexityColor = (level: string) => {
    switch (level) {
      case 'Simple':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'Moderate':
        return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'Complex':
        return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'Very Complex':
        return 'text-red-600 bg-red-50 border-red-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <div className="flex items-center gap-3 mb-2">
            <FileCode className="w-5 h-5 text-teams-purple" />
            <p className="text-xs font-semibold text-gray-500 uppercase">Total Files</p>
          </div>
          <p className="text-2xl font-bold text-gray-900">{data.file_structure.total_files.toLocaleString()}</p>
          <p className="text-xs text-gray-500 mt-1">{data.file_structure.total_size_mb} MB</p>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <div className="flex items-center gap-3 mb-2">
            <Folder className="w-5 h-5 text-blue-600" />
            <p className="text-xs font-semibold text-gray-500 uppercase">Directories</p>
          </div>
          <p className="text-2xl font-bold text-gray-900">{data.file_structure.folder_count}</p>
          <p className="text-xs text-gray-500 mt-1">Max depth: {data.complexity.max_directory_depth}</p>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <div className="flex items-center gap-3 mb-2">
            <Package className="w-5 h-5 text-green-600" />
            <p className="text-xs font-semibold text-gray-500 uppercase">Dependencies</p>
          </div>
          <p className="text-2xl font-bold text-gray-900">{data.dependencies.total_count}</p>
          <p className="text-xs text-gray-500 mt-1">Across all package managers</p>
        </div>

        <div className={`border rounded-xl p-4 ${getComplexityColor(data.complexity.complexity_level)}`}>
          <div className="flex items-center gap-3 mb-2">
            <TrendingUp className="w-5 h-5" />
            <p className="text-xs font-semibold uppercase">Complexity</p>
          </div>
          <p className="text-2xl font-bold">{data.complexity.complexity_level}</p>
          <p className="text-xs mt-1">Score: {data.complexity.complexity_score}/100</p>
        </div>
      </div>

      {/* Tech Stack */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="bg-gradient-to-r from-purple-50 to-blue-50 px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <Layers className="w-5 h-5 text-teams-purple" />
            <h3 className="font-semibold text-gray-900">Technology Stack</h3>
          </div>
        </div>
        <div className="p-6">
          {Object.keys(data.tech_stack).length === 0 ? (
            <p className="text-gray-500 text-sm">No technologies detected</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {Object.entries(data.tech_stack).map(([category, techs]) => (
                <div key={category}>
                  <p className="text-xs font-semibold text-gray-500 uppercase mb-3">{category}</p>
                  <div className="flex flex-wrap gap-2">
                    {techs.map((tech) => (
                      <span
                        key={tech}
                        className="px-3 py-1.5 bg-teams-purple/10 text-teams-purple rounded-lg text-sm font-medium border border-teams-purple/20"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* File Types */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="bg-gradient-to-r from-blue-50 to-green-50 px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <FileType className="w-5 h-5 text-blue-600" />
            <h3 className="font-semibold text-gray-900">File Types Distribution</h3>
          </div>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(data.file_structure.file_types)
              .slice(0, 8)
              .map(([ext, count]) => (
                <div key={ext} className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                  <p className="text-xs text-gray-500 mb-1">.{ext}</p>
                  <p className="text-lg font-bold text-gray-900">{count}</p>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* Top Folders */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="bg-gradient-to-r from-green-50 to-yellow-50 px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <Box className="w-5 h-5 text-green-600" />
            <h3 className="font-semibold text-gray-900">Top Folders by File Count</h3>
          </div>
        </div>
        <div className="p-6">
          <div className="space-y-3">
            {data.file_structure.top_folders.slice(0, 10).map((folder, index) => (
              <div key={folder.path} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                <div className="flex items-center gap-3 flex-1">
                  <span className="text-sm font-bold text-gray-400 w-6">#{index + 1}</span>
                  <code className="text-sm text-gray-700 font-mono">{folder.path}</code>
                </div>
                <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium">
                  {folder.files} files
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
