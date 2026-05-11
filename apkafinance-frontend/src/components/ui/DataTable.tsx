import React, { useState } from 'react';
import { 
  ChevronUp, 
  ChevronDown, 
  Search, 
  EyeOff, 
  Download, 
  FileText, 
  Grid3X3,
  Loader2 
} from 'lucide-react';

export interface Column {
  header: string;
  accessor: string;
  sortable?: boolean;
  render?: (row: any) => React.ReactNode;
}

interface DataTableProps {
  columns: Column[];
  data: any[];
  loading?: boolean;
  // Searching & Filtering
  searchPlaceholder?: string;
  onSearchChange?: (value: string) => void;
  // Sorting
  sortField?: string;
  sortOrder?: 'asc' | 'desc';
  onSort?: (field: string, order: 'asc' | 'desc') => void;
  // Pagination
  currentPage?: number;
  lastPage?: number;
  onPageChange?: (page: number) => void;
  // Advanced Export Actions
  onExportPDF?: () => void;
  onExportExcel?: () => void;
}

const DataTable: React.FC<DataTableProps> = ({
  columns,
  data,
  loading = false,
  searchPlaceholder = 'Search records...',
  onSearchChange,
  sortField,
  sortOrder,
  onSort,
  currentPage,
  lastPage,
  onPageChange,
  onExportPDF,
  onExportExcel,
}) => {
  const [searchValue, setSearchValue] = useState('');
  const [visibleColumns, setVisibleColumns] = useState<string[]>(columns.map(c => c.accessor));
  const [showColumnDropdown, setShowColumnDropdown] = useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearchChange) onSearchChange(searchValue);
  };

  const handleSortClick = (field: string) => {
    if (!onSort || !sortField) return;
    const order = sortField === field && sortOrder === 'asc' ? 'desc' : 'asc';
    onSort(field, order);
  };

  const toggleColumn = (accessor: string) => {
    if (visibleColumns.includes(accessor)) {
      if (visibleColumns.length > 1) {
        setVisibleColumns(visibleColumns.filter(c => c !== accessor));
      }
    } else {
      setVisibleColumns([...visibleColumns, accessor]);
    }
  };

  return (
    <div className="glass-panel p-6 space-y-4">
      
      {/* Table Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        
        {/* Search */}
        {onSearchChange && (
          <form onSubmit={handleSearchSubmit} className="relative max-w-md w-full">
            <input
              type="text"
              placeholder={searchPlaceholder}
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              className="w-full bg-background-input border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm focus:border-brand/50 focus:outline-none focus:ring-1 focus:ring-brand/30 transition-all font-sans text-slate-100"
            />
            <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
            <button type="submit" className="hidden">Search</button>
          </form>
        )}

        {/* Action Controls */}
        <div className="flex items-center flex-wrap gap-2 md:ml-auto">
          
          {/* Column Toggle dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowColumnDropdown(!showColumnDropdown)}
              className="flex items-center px-4 py-2.5 text-xs font-semibold bg-background-input hover:bg-background-hover border border-border rounded-xl text-slate-300 hover:text-slate-100 transition-colors"
            >
              <EyeOff className="w-4 h-4 mr-2" />
              Column View
            </button>
            {showColumnDropdown && (
              <div className="absolute right-0 mt-2 z-50 w-52 glass-panel p-4 shadow-brand-lg">
                <p className="text-xs font-bold text-slate-400 mb-3 uppercase tracking-wider font-mono">Toggle Columns</p>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {columns.map((col) => (
                    <label key={col.accessor} className="flex items-center space-x-2.5 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={visibleColumns.includes(col.accessor)}
                        onChange={() => toggleColumn(col.accessor)}
                        className="w-4 h-4 rounded text-brand bg-background-input border-border focus:ring-brand/40"
                      />
                      <span className="text-xs text-slate-300 font-sans hover:text-slate-100">{col.header}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* PDF Export */}
          {onExportPDF && (
            <button
              onClick={onExportPDF}
              className="flex items-center px-4 py-2.5 text-xs font-bold bg-background-input hover:bg-background-hover border border-border rounded-xl text-brand hover:text-brand-light transition-all"
            >
              <FileText className="w-4 h-4 mr-2" />
              Export PDF
            </button>
          )}

          {/* Excel Export */}
          {onExportExcel && (
            <button
              onClick={onExportExcel}
              className="flex items-center px-4 py-2.5 text-xs font-bold bg-brand hover:bg-brand-hover text-black rounded-xl shadow-brand font-sans transition-all"
            >
              <Download className="w-4 h-4 mr-2" />
              Export Excel
            </button>
          )}
        </div>
      </div>

      {/* Grid Table Layout */}
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm text-left text-slate-300 border-collapse">
          <thead className="text-xs uppercase tracking-wider font-mono text-slate-400 bg-background-input/60 border-b border-border">
            <tr>
              {columns
                .filter((col) => visibleColumns.includes(col.accessor))
                .map((col) => (
                  <th
                    key={col.accessor}
                    className={`px-6 py-4 font-bold select-none ${col.sortable && onSort ? 'cursor-pointer hover:bg-background-hover/30 hover:text-slate-100 transition-colors' : ''}`}
                    onClick={() => col.sortable && handleSortClick(col.accessor)}
                  >
                    <div className="flex items-center space-x-1.5">
                      <span>{col.header}</span>
                      {col.sortable && sortField === col.accessor && (
                        sortOrder === 'asc' ? <ChevronUp className="w-3.5 h-3.5 text-brand" /> : <ChevronDown className="w-3.5 h-3.5 text-brand" />
                      )}
                    </div>
                  </th>
                ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              // Loading Skel Rows
              Array.from({ length: 5 }).map((_, rIdx) => (
                <tr key={rIdx} className="border-b border-border/40 bg-background-card/20">
                  {columns
                    .filter((col) => visibleColumns.includes(col.accessor))
                    .map((col, cIdx) => (
                      <td key={col.accessor + cIdx} className="px-6 py-4.5">
                        <div className="h-4 bg-background-hover rounded-md animate-pulse w-2/3" />
                      </td>
                    ))}
                </tr>
              ))
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={visibleColumns.length} className="px-6 py-12 text-center text-slate-500 font-sans">
                  <Grid3X3 className="w-8 h-8 mx-auto mb-3 text-slate-600" />
                  No records found matching filters.
                </td>
              </tr>
            ) : (
              data.map((row, rIdx) => (
                <tr key={row.id || rIdx} className="border-b border-border/40 bg-background-card/10 hover:bg-background-hover/20 transition-all">
                  {columns
                    .filter((col) => visibleColumns.includes(col.accessor))
                    .map((col) => (
                      <td key={col.accessor} className="px-6 py-4 font-sans text-slate-300 whitespace-nowrap">
                        {col.render ? col.render(row) : (row[col.accessor] ?? '—')}
                      </td>
                    ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {currentPage && lastPage && onPageChange && lastPage > 1 && (
        <div className="flex items-center justify-between pt-4 font-sans text-slate-400">
          <span className="text-xs font-mono">
            Page {currentPage} of {lastPage}
          </span>
          <div className="flex items-center space-x-1">
            <button
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-3.5 py-1.5 rounded-xl border border-border/80 bg-background-input text-xs font-medium hover:bg-background-hover disabled:opacity-40 disabled:hover:bg-background-input transition-colors select-none"
            >
              Previous
            </button>
            
            {Array.from({ length: lastPage }).map((_, idx) => {
              const p = idx + 1;
              const isCurrent = p === currentPage;
              return (
                <button
                  key={p}
                  onClick={() => onPageChange(p)}
                  className={`w-8.5 h-8.5 text-xs font-bold rounded-xl transition-all ${
                    isCurrent 
                      ? 'bg-brand text-black shadow-brand' 
                      : 'border border-border/40 bg-background-input/40 hover:bg-background-hover text-slate-300'
                  }`}
                >
                  {p}
                </button>
              );
            })}

            <button
              onClick={() => onPageChange(currentPage + 1)}
              disabled={currentPage === lastPage}
              className="px-3.5 py-1.5 rounded-xl border border-border/80 bg-background-input text-xs font-medium hover:bg-background-hover disabled:opacity-40 disabled:hover:bg-background-input transition-colors select-none"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DataTable;
