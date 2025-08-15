import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@haive/ui"
import { Button } from "@haive/ui"
import { cn } from "@haive/ui/lib/utils";

// Define response type
interface ApiResponse {
  status: number;
  headers: Record<string, string>;
  data: unknown;
  timeTaken: number;
}

interface ResponseDisplayProps {
  response: ApiResponse | null;
  loading: boolean;
  copied: boolean;
  copyResponse: () => void;
}

// Utility function to format bytes
const formatBytes = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

const ResponseDisplay: React.FC<ResponseDisplayProps> = ({ response, loading, copied, copyResponse }) => {
  return (
    <Card className="bg-gray-900 border-gray-800 shadow-md">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-center">
          <CardTitle className="text-lg flex items-center gap-2 text-gray-100">
            <span className="text-blue-400">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4"></path><path d="M12 8h.01"></path></svg>
            </span>
            Response
            {response && (
              <div className={cn(
                "text-xs font-mono px-2 py-0.5 ml-2 rounded-full",
                response.status >= 200 && response.status < 300 
                  ? "bg-green-900/30 text-green-400" 
                  : "bg-red-900/30 text-red-400"
              )}>
                {response.status}
              </div>
            )}
          </CardTitle>
          <Button 
            variant="outline" 
            size="sm" 
            className="ml-auto h-8 text-xs bg-gray-800 border-gray-700 hover:bg-gray-700 text-gray-200" 
            onClick={copyResponse}
            disabled={!response}
          >
            {copied ? "Copied!" : "Copy JSON"}
          </Button>
        </div>
        <CardDescription className="text-gray-400">API response details</CardDescription>
      </CardHeader>
      <CardContent className="pt-4">
        {loading ? (
          <div className="py-6 text-center text-gray-400 flex flex-col items-center gap-2">
            <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-blue-400"></div>
            <span className="text-sm">Waiting for response...</span>
          </div>
        ) : response ? (
          <div className="space-y-4">
            {/* Headers section */}
            <div className="space-y-2">
              <div className="flex items-center">
                <h3 className="text-sm font-medium text-gray-300">Headers</h3>
                <div className="ml-2 text-xs bg-gray-800 px-1.5 py-0.5 rounded text-gray-400">
                  {Object.keys(response.headers || {}).length} items
                </div>
              </div>
              <div className="bg-gray-800 border border-gray-700 rounded-md overflow-hidden">
                <div className="max-h-[150px] overflow-y-auto">
                  <table className="w-full text-xs">
                    <tbody>
                      {Object.entries(response.headers || {}).map(([key, value]) => (
                        <tr key={key} className="border-b border-gray-700 last:border-0">
                          <td className="py-1.5 px-3 font-medium text-gray-400">{key}</td>
                          <td className="py-1.5 px-3 font-mono text-gray-300 break-all">{String(value)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Response body */}
            <div className="space-y-2">
              <div className="flex justify-between">
                <h3 className="text-sm font-medium text-gray-300">Response Body</h3>
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <div>Size: {formatBytes(JSON.stringify(response.data).length)}</div>
                  <div>Time: {response.timeTaken}ms</div>
                </div>
              </div>
              
              <div className="bg-gray-800 border border-gray-700 rounded-md p-4 overflow-hidden">
                <pre className="text-xs font-mono whitespace-pre-wrap text-gray-300 max-h-[500px] overflow-y-auto">
                  {JSON.stringify(response.data, null, 2)}
                </pre>
              </div>
            </div>
          </div>
        ) : (
          <div className="py-6 text-center text-gray-400">
            No response data available yet
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ResponseDisplay; 