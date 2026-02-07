/**
 * Central lifecycle for object URLs (blob:) created by file input nodes.
 * Revoke when nodes are removed or graph is cleared to avoid leaks.
 */

const nodeUrls = new Map<string, string>();

function isBlobUrl(url: unknown): url is string {
  return typeof url === 'string' && url.startsWith('blob:');
}

export const previewService = {
  /** Register or replace object URL for a node. Revokes previous blob URL for this node. */
  setNodeURL(nodeId: string, url: string): void {
    const prev = nodeUrls.get(nodeId);
    if (prev && isBlobUrl(prev)) {
      URL.revokeObjectURL(prev);
    }
    nodeUrls.delete(nodeId);
    if (isBlobUrl(url)) {
      nodeUrls.set(nodeId, url);
    }
  },

  /** Revoke and forget object URL for a node (e.g. on remove). */
  revokeNode(nodeId: string): void {
    const url = nodeUrls.get(nodeId);
    if (url && isBlobUrl(url)) {
      URL.revokeObjectURL(url);
    }
    nodeUrls.delete(nodeId);
  },

  /** Revoke all tracked object URLs (e.g. on clear graph). */
  revokeAll(): void {
    nodeUrls.forEach((url) => {
      if (isBlobUrl(url)) URL.revokeObjectURL(url);
    });
    nodeUrls.clear();
  },
};
