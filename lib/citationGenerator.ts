import { Article, CitationFormat } from '@/types';

export class CitationGenerator {
  static generateCitation(article: Article): CitationFormat {
    const authors = article.authors.map(author => `${author.lastName}, ${author.firstName[0]}.`).join(', ');
    const year = article.publishedDate ? new Date(article.publishedDate).getFullYear() : new Date().getFullYear();
    const title = article.title;
    const journal = "EJMCA"; // Eastern Journal of Medicine, Chemistry & Analytics
    const volume = article.volume;
    const issue = article.issue;
    const pages = article.pages;
    const doi = article.doi;

    return {
      ieee: `${authors} "${title}," ${journal}, vol. ${volume}, no. ${issue}, pp. ${pages}, ${year}${doi ? `, doi: ${doi}` : ''}.`,
      
      apa: `${authors} (${year}). ${title}. ${journal}, ${volume}(${issue}), ${pages}${doi ? `. https://doi.org/${doi}` : ''}.`,
      
      chicago: `${authors} "${title}." ${journal} ${volume}, no. ${issue} (${year}): ${pages}${doi ? `. https://doi.org/${doi}` : ''}.`,
      
      harvard: `${authors}, ${year}. ${title}. ${journal}, ${volume}(${issue}), pp.${pages}${doi ? `. Available at: https://doi.org/${doi}` : ''}.`,
      
      gost: `${authors} ${title} // ${journal}. — ${year}. — Т. ${volume}, № ${issue}. — С. ${pages}${doi ? `. — DOI: ${doi}` : ''}.`
    };
  }

  static generateBibTeX(article: Article): string {
    const authors = article.authors.map(author => `${author.firstName} ${author.lastName}`).join(' and ');
    const year = article.publishedDate ? new Date(article.publishedDate).getFullYear() : new Date().getFullYear();
    
    return `@article{${article.id}_${year},
  author    = {${authors}},
  title     = {${article.title}},
  journal   = {Eastern Journal of Medicine, Chemistry \\& Analytics},
  volume    = {${article.volume}},
  number    = {${article.issue}},
  pages     = {${article.pages}},
  year      = {${year}},${article.doi ? `\n  doi       = {${article.doi}},` : ''}
  publisher = {EJMCA}
}`;
  }

  static generateRIS(article: Article): string {
    const authors = article.authors.map(author => `AU  - ${author.lastName}, ${author.firstName}`).join('\n');
    const year = article.publishedDate ? new Date(article.publishedDate).getFullYear() : new Date().getFullYear();
    
    return `TY  - JOUR
${authors}
TI  - ${article.title}
JO  - Eastern Journal of Medicine, Chemistry & Analytics
VL  - ${article.volume}
IS  - ${article.issue}
SP  - ${article.pages?.split('-')[0] || ''}
EP  - ${article.pages?.split('-')[1] || ''}
PY  - ${year}${article.doi ? `\nDO  - ${article.doi}` : ''}
PB  - EJMCA
ER  - `;
  }

  static generateEndNote(article: Article): string {
    const authors = article.authors.map(author => `${author.lastName}, ${author.firstName}`).join('\n%A ');
    const year = article.publishedDate ? new Date(article.publishedDate).getFullYear() : new Date().getFullYear();
    
    return `%0 Journal Article
%A ${authors}
%T ${article.title}
%J Eastern Journal of Medicine, Chemistry & Analytics
%V ${article.volume}
%N ${article.issue}
%P ${article.pages}
%D ${year}${article.doi ? `\n%R ${article.doi}` : ''}
%I EJMCA`;
  }

  static downloadCitation(content: string, filename: string, format: string) {
    const mimeTypes = {
      'bibtex': 'application/x-bibtex',
      'ris': 'application/x-research-info-systems',
      'endnote': 'application/x-endnote-refer',
      'txt': 'text/plain'
    };

    const blob = new Blob([content], { 
      type: mimeTypes[format as keyof typeof mimeTypes] || 'text/plain' 
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  // Генерация DOI для статьи (симуляция)
  static generateDOI(article: Article): string {
    const year = article.publishedDate ? new Date(article.publishedDate).getFullYear() : new Date().getFullYear();
    return `10.31173/ejmca.${year}.${article.volume}.${article.issue}.${article.id}`;
  }

  // Проверка формата DOI
  static validateDOI(doi: string): boolean {
    const doiRegex = /^10\.\d{4,}\/[-._;()\/:a-zA-Z0-9]+$/;
    return doiRegex.test(doi);
  }
}