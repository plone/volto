type BlockDocsSource = {
    block?: string;
    variation?: string;
    element?: string;
    title?: string;
    document_model?: string;
    path: string;
};
declare function parseFrontmatter(markdown: string): Record<string, string>;
declare function stripFrontmatter(markdown: string): string;
declare function findBlocksDocs(paths: string[]): BlockDocsSource[];
declare function getBlocksDocsLoaderCode(sources: BlockDocsSource[]): string;
declare function createBlocksDocsLoader(paths: string[], { tempInProject }?: {
    tempInProject?: boolean;
}): string;

export { type BlockDocsSource, createBlocksDocsLoader, findBlocksDocs, getBlocksDocsLoaderCode, parseFrontmatter, stripFrontmatter };
