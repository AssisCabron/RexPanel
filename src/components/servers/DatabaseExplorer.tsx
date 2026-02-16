"use client";

import { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Database, 
  Table, 
  Play, 
  ChevronRight, 
  Search, 
  RefreshCw, 
  Loader2, 
  AlertCircle,
  Code,
  Layout,
  Trash2,
  Trash,
  Check,
  X,
  Edit2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useNotification } from '@/context/NotificationContext';
import Editor from 'react-simple-code-editor';
import Prism from 'prismjs';
import 'prismjs/components/prism-sql';
// Import prism themes or add custom ones below

interface DatabaseExplorerProps {
  serverId: string;
  daemonUrl: string;
}

export function DatabaseExplorer({ serverId, daemonUrl }: DatabaseExplorerProps) {
  const { notify } = useNotification();
  const [tables, setTables] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<'tables' | 'sql'>('tables');
  const [selectedTable, setSelectedTable] = useState<string | null>(null);
  const [tableData, setTableData] = useState<any[]>([]);
  const [tableFields, setTableFields] = useState<any[]>([]);
  const [sqlQuery, setSqlQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dbStatus, setDbStatus] = useState<'online' | 'offline' | 'booting'>('offline');
  const [primaryKeys, setPrimaryKeys] = useState<string[]>([]);
  const [editingCell, setEditingCell] = useState<{ rowIndex: number, fieldName: string } | null>(null);
  const [editValue, setEditValue] = useState<string>('');

  const fetchStatus = async () => {
    try {
      const res = await axios.get(`${daemonUrl}/api/servers/${serverId}/database/status`);
      setDbStatus(res.data.status);
    } catch (err) {
      setDbStatus('offline');
    }
  };

  const fetchTables = async () => {
    try {
      const res = await axios.post(`${daemonUrl}/api/servers/${serverId}/database/query`, {
        sql: 'SHOW TABLES'
      });
      const tableNames = res.data.rows.map((row: any) => Object.values(row)[0]);
      setTables(tableNames);
      if (tableNames.length > 0 && !selectedTable) {
        // Automatically hide detail if none selected
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to fetch tables');
    }
  };

  const fetchTableData = async (tableName: string) => {
    setLoading(true);
    setSelectedTable(tableName);
    setError(null);
    setPrimaryKeys([]);
    setEditingCell(null);
    try {
      // 1. Fetch Data
      const res = await axios.post(`${daemonUrl}/api/servers/${serverId}/database/query`, {
        sql: `SELECT * FROM \`${tableName}\` LIMIT 100`
      });
      setTableData(res.data.rows);
      setTableFields(res.data.fields);

      // 2. Fetch PKs
      const pkRes = await axios.post(`${daemonUrl}/api/servers/${serverId}/database/query`, {
        sql: `SHOW KEYS FROM \`${tableName}\` WHERE Key_name = 'PRIMARY'`
      });
      const pks = pkRes.data.rows.map((row: any) => row.Column_name);
      setPrimaryKeys(pks);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to fetch table data');
    }
    setLoading(false);
  };

  const runCustomSql = async () => {
    if (!sqlQuery.trim()) return;
    setLoading(true);
    setError(null);
    setSelectedTable(null); // Clear active table browse view
    try {
      const res = await axios.post(`${daemonUrl}/api/servers/${serverId}/database/query`, {
        sql: sqlQuery
      });
      setTableData(res.data.rows || []);
      setTableFields(res.data.fields || []);
      notify({
        title: 'Query Successful',
        message: 'SQL execution completed successfully.',
        type: 'success'
      });
    } catch (err: any) {
      setError(err.response?.data?.error || 'Query execution failed');
    }
    setLoading(false);
  };

  const deleteTable = async (tableName: string) => {
    if (!confirm(`Are you sure you want to DROP table "${tableName}"? This cannot be undone.`)) return;
    setLoading(true);
    try {
      await axios.post(`${daemonUrl}/api/servers/${serverId}/database/query`, {
        sql: `DROP TABLE \`${tableName}\``
      });
      notify({ title: 'Table Dropped', message: `Table ${tableName} was successfully deleted.`, type: 'success' });
      if (selectedTable === tableName) setSelectedTable(null);
      fetchTables();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to drop table');
    }
    setLoading(false);
  };

  const deleteRow = async (rowIndex: number) => {
    if (!selectedTable) return;
    const row = tableData[rowIndex];
    
    // Build WHERE clause based on PKs
    let whereClause = '';
    if (primaryKeys.length > 0) {
      whereClause = primaryKeys.map(pk => `\`${pk}\` = ${typeof row[pk] === 'string' ? `'${row[pk]}'` : row[pk]}`).join(' AND ');
    } else {
      // Riskier: use all data to identify row if no PK
      whereClause = Object.entries(row).map(([k, v]) => `\`${k}\` = ${v === null ? 'NULL' : (typeof v === 'string' ? `'${v}'` : v)}`).join(' AND ');
    }

    if (!confirm('Are you sure you want to delete this row?')) return;

    setLoading(true);
    try {
      await axios.post(`${daemonUrl}/api/servers/${serverId}/database/query`, {
        sql: `DELETE FROM \`${selectedTable}\` WHERE ${whereClause}`
      });
      notify({ title: 'Row Deleted', message: 'Row removed successfully.', type: 'success' });
      fetchTableData(selectedTable);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to delete row');
    }
    setLoading(false);
  };

  const updateCell = async (rowIndex: number, fieldName: string, newValue: any) => {
    if (!selectedTable) return;
    const row = tableData[rowIndex];
    const oldValue = row[fieldName];
    const isNumber = typeof oldValue === 'number';
    const isBoolean = typeof oldValue === 'boolean';
    
    // Normalize value
    let finalValue: any = newValue;
    if (isNumber) finalValue = Number(newValue);
    if (isBoolean) finalValue = newValue === 'true' || newValue === '1' || newValue === 1;

    if (String(oldValue) === String(newValue)) {
      setEditingCell(null);
      return;
    }

    // Build WHERE clause based on PKs
    let whereClause = '';
    if (primaryKeys.length > 0) {
      whereClause = primaryKeys.map(pk => `\`${pk}\` = ${typeof row[pk] === 'string' ? `'${row[pk]}'` : row[pk]}`).join(' AND ');
    } else {
      whereClause = Object.entries(row).map(([k, v]) => `\`${k}\` = ${v === null ? 'NULL' : (typeof v === 'string' ? `'${v}'` : v)}`).join(' AND ');
    }

    setEditingCell(null); // Close editor early for responsiveness
    setLoading(true);
    try {
      const sqlVal = finalValue === null ? 'NULL' : (typeof finalValue === 'number' || typeof finalValue === 'boolean' ? finalValue : `'${finalValue}'`);
      await axios.post(`${daemonUrl}/api/servers/${serverId}/database/query`, {
        sql: `UPDATE \`${selectedTable}\` SET \`${fieldName}\` = ${sqlVal} WHERE ${whereClause}`
      });
      notify({ title: 'Updated', message: 'Data updated successfully.', type: 'success' });
      fetchTableData(selectedTable);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to update data');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTables();
    fetchStatus();
    const interval = setInterval(fetchStatus, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="glass rounded-[2rem] border border-white/5 overflow-hidden flex flex-col h-[700px] animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Tab Navigation */}
      <div className="p-4 border-b border-white/5 bg-white/[0.02] flex items-center justify-between">
        <div className="flex items-center gap-1.5 p-1 bg-black/20 rounded-xl border border-white/5">
          <button 
            onClick={() => setActiveTab('tables')}
            className={cn(
              "px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2",
              activeTab === 'tables' ? "bg-primary/20 text-primary" : "text-muted-foreground hover:text-white"
            )}
          >
            <Table size={14} /> Browse Tables
          </button>
          <button 
            onClick={() => setActiveTab('sql')}
            className={cn(
              "px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2",
              activeTab === 'sql' ? "bg-primary/20 text-primary" : "text-muted-foreground hover:text-white"
            )}
          >
            <Code size={14} /> SQL Editor
          </button>
        </div>
        
        <div className="flex items-center gap-4">
          <div className={cn(
            "flex items-center gap-2 px-3 py-1.5 rounded-full border text-[10px] font-black uppercase tracking-widest transition-all duration-500",
            dbStatus === 'online' ? "bg-emerald-400/10 border-emerald-400/20 text-emerald-400 shadow-[0_0_15px_-5px_rgba(52,211,153,0.3)]" :
            dbStatus === 'booting' ? "bg-amber-400/10 border-amber-400/20 text-amber-400 animate-pulse" :
            "bg-rose-400/10 border-rose-400/20 text-rose-400 opacity-50"
          )}>
            <div className={cn(
              "w-1.5 h-1.5 rounded-full",
              dbStatus === 'online' ? "bg-emerald-400 animate-pulse" :
              dbStatus === 'booting' ? "bg-amber-400" :
              "bg-rose-400"
            )} />
            {dbStatus}
          </div>
          
          <button 
            onClick={() => { fetchTables(); fetchStatus(); }}
            className="p-2 hover:bg-white/5 rounded-lg transition-colors text-muted-foreground hover:text-white"
            title="Refresh Tables"
          >
            <RefreshCw size={16} />
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar: Tables List */}
        {activeTab === 'tables' && (
          <div className="w-64 border-r border-white/5 bg-black/20 flex flex-col">
            <div className="p-4 border-b border-white/5">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input 
                  type="text" 
                  placeholder="Search tables..."
                  className="w-full bg-white/5 border border-white/10 rounded-lg py-1.5 pl-9 pr-3 text-xs focus:outline-none focus:border-primary/50 transition-all font-medium"
                />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-2 space-y-1 scrollbar-thin">
              {tables.length === 0 ? (
                <div className="p-4 text-center text-xs text-muted-foreground italic">
                  No tables found
                </div>
              ) : (
                tables.map(table => (
                  <div key={table} className="group relative">
                    <button 
                      onClick={() => fetchTableData(table)}
                      className={cn(
                        "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all group",
                        selectedTable === table 
                          ? "bg-primary/10 text-primary border border-primary/20" 
                          : "text-muted-foreground hover:bg-white/5 hover:text-white border border-transparent"
                      )}
                    >
                      <Table size={14} className={cn(selectedTable === table ? "text-primary" : "text-muted-foreground group-hover:text-white")} />
                      <span className="truncate pr-8">{table}</span>
                      <ChevronRight size={12} className="ml-auto opacity-0 group-hover:opacity-40" />
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); deleteTable(table); }}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-rose-400 opacity-0 group-hover:opacity-100 hover:bg-rose-400/10 rounded-lg transition-all"
                      title="Drop Table"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Content Area */}
        <div className="flex-1 flex flex-col overflow-hidden bg-black/40">
          {activeTab === 'sql' && (
            <div className="flex-1 flex flex-col p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black uppercase tracking-widest text-primary flex items-center gap-2">
                  <Play size={14} /> Run SQL Console
                </h3>
              </div>
              <div className="flex-1 min-h-0 flex flex-col relative group/editor">
                <style dangerouslySetInnerHTML={{ __html: `
                  .sql-editor-container {
                    font-family: 'JetBrains Mono', 'Fira Code', monospace !important;
                    font-size: 14px !important;
                  }
                  .sql-editor-container textarea {
                    outline: none !important;
                  }
                  .token.keyword { color: #82aaff; font-weight: bold; }
                  .token.string { color: #c3e88d; }
                  .token.number { color: #f78c6c; }
                  .token.punctuation { color: #89ddff; }
                  .token.operator { color: #89ddff; }
                  .token.comment { color: #546e7a; font-style: italic; }
                  .token.boolean { color: #ff9e64; }
                  .token.function { color: #82aaff; }
                `}} />
                <div className="absolute inset-0 bg-black/40 border border-white/10 rounded-2xl overflow-y-auto focus-within:ring-2 focus-within:ring-primary/40 focus-within:border-primary/40 transition-all shadow-inner scrollbar-thin">
                  <Editor
                    value={sqlQuery}
                    onValueChange={code => setSqlQuery(code)}
                    highlight={code => Prism.highlight(code, Prism.languages.sql, 'sql')}
                    padding={24}
                    className="sql-editor-container"
                    placeholder="-- Write your SQL query here..."
                    style={{ minHeight: '100%' }}
                  />
                </div>
                <button 
                  onClick={runCustomSql}
                  disabled={loading}
                  className="absolute bottom-4 right-4 bg-primary text-primary-foreground px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest shadow-lg hover:translate-y-[-2px] active:translate-y-0 transition-all flex items-center gap-2 disabled:opacity-50 z-10"
                >
                  {loading ? <Loader2 size={16} className="animate-spin" /> : <Play size={16} fill="currentColor" />}
                   Execute Query
                </button>
              </div>
            </div>
          )}

          {activeTab === 'tables' && !selectedTable && (
            <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground space-y-4 opacity-40">
              <Layout size={64} />
              <p className="font-bold">Select a table to browse its data</p>
            </div>
          )}

          {(selectedTable || (activeTab === 'sql' && tableFields.length > 0)) && (
            <div className="flex-1 flex flex-col overflow-hidden">
               {error ? (
                  <div className="m-6 p-4 rounded-xl bg-rose-400/5 border border-rose-400/10 flex items-center gap-3 text-rose-400 text-sm animate-in shake duration-300">
                    <AlertCircle size={18} /> {error}
                  </div>
               ) : (
                <div className="flex-1 overflow-x-auto overflow-y-auto scrollbar-thin">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="sticky top-0 bg-white/[0.03] backdrop-blur-md z-10 border-b border-white/5">
                      <tr>
                        {(tableFields || []).map((field, i) => (
                           <th key={i} className="px-4 py-3 font-black text-muted-foreground uppercase tracking-widest border-r border-white/5 last:border-0">
                             {field?.name || `Column ${i+1}`}
                           </th>
                        ))}
                        <th className="px-4 py-3 font-black text-muted-foreground uppercase tracking-widest w-16">
                           Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {!Array.isArray(tableData) || tableData.length === 0 ? (
                        <tr>
                          <td colSpan={tableFields?.length || 1} className="px-4 py-8 text-center text-muted-foreground italic">
                            {Array.isArray(tableData) ? 'Empty result set' : 'Query executed successfully (No rows returned)'}
                          </td>
                        </tr>
                      ) : (
                        tableData.map((row, i) => (
                          <tr key={i} className="hover:bg-white/[0.02] transition-colors group/row">
                            {(tableFields || []).map((field, j) => {
                              const isEditing = editingCell?.rowIndex === i && editingCell?.fieldName === field.name;
                              return (
                                <td 
                                  key={j} 
                                  className={cn(
                                    "px-4 py-3 font-mono text-slate-300 border-r border-white/5 last:border-0 truncate max-w-[200px] cursor-pointer hover:bg-white/5 transition-all",
                                    isEditing && "p-0 bg-primary/10"
                                  )}
                                  onClick={() => {
                                    if (!isEditing) {
                                      setEditingCell({ rowIndex: i, fieldName: field.name });
                                      setEditValue(row[field.name] === null ? '' : String(row[field.name]));
                                    }
                                  }}
                                  title={row && field ? String(row[field.name]) : ''}
                                >
                                  {isEditing ? (
                                    <input 
                                      autoFocus
                                      value={editValue}
                                      onChange={e => setEditValue(e.target.value)}
                                      onBlur={() => updateCell(i, field.name, editValue)}
                                      onKeyDown={e => {
                                        if (e.key === 'Enter') updateCell(i, field.name, editValue);
                                        if (e.key === 'Escape') setEditingCell(null);
                                      }}
                                      className="w-full h-full bg-transparent px-4 py-3 outline-none border-none text-primary font-bold focus:ring-1 focus:ring-primary/50"
                                    />
                                  ) : (
                                    row && field && row[field.name] === null ? (
                                      <span className="text-muted-foreground/30 italic">NULL</span>
                                    ) : (
                                      row && field ? String(row[field.name]) : ''
                                    )
                                  )}
                                </td>
                              );
                            })}
                            <td className="px-4 py-3 text-center">
                               <button 
                                 onClick={() => deleteRow(i)}
                                 className="p-2 text-rose-400 opacity-0 group-hover/row:opacity-100 hover:bg-rose-400/10 rounded-lg transition-all"
                                 title="Delete Row"
                               >
                                 <Trash size={14} />
                               </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
               )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
