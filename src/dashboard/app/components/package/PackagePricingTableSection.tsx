"use client";
import React from 'react';
import { Table, Car, Hotel, Plus, Trash2, Sparkles, X } from 'lucide-react';
import { Input } from "../ui/input";

interface PackagePricingTableSectionProps {
  enabled: boolean;
  setEnabled: (val: boolean) => void;
  // Table 1: Cost / Pricing Table
  title: string;
  setTitle: (val: string) => void;
  headers: string[];
  setHeaders: React.Dispatch<React.SetStateAction<string[]>>;
  rows: string[][];
  setRows: React.Dispatch<React.SetStateAction<string[][]>>;
  // Table 2: Accommodation / Hotel Table
  hotelEnabled: boolean;
  setHotelEnabled: (val: boolean) => void;
  hotelTitle: string;
  setHotelTitle: (val: string) => void;
  hotelHeaders: string[];
  setHotelHeaders: React.Dispatch<React.SetStateAction<string[]>>;
  hotelRows: string[][];
  setHotelRows: React.Dispatch<React.SetStateAction<string[][]>>;
}

export function PackagePricingTableSection({
  enabled,
  setEnabled,
  title,
  setTitle,
  headers,
  setHeaders,
  rows,
  setRows,
  hotelEnabled,
  setHotelEnabled,
  hotelTitle,
  setHotelTitle,
  hotelHeaders,
  setHotelHeaders,
  hotelRows,
  setHotelRows,
}: PackagePricingTableSectionProps) {
  // ── Table 1 Operations ──
  const handleAddPriceColumn = () => {
    const colName = `Column ${headers.length + 1}`;
    setHeaders(prev => [...prev, colName]);
    setRows(prev => prev.map(row => [...row, '']));
  };

  const handleRemovePriceColumn = (colIndex: number) => {
    if (headers.length <= 1) return;
    setHeaders(prev => prev.filter((_, i) => i !== colIndex));
    setRows(prev => prev.map(row => row.filter((_, i) => i !== colIndex)));
  };

  const handleUpdatePriceHeader = (colIndex: number, val: string) => {
    setHeaders(prev => prev.map((h, i) => (i === colIndex ? val : h)));
  };

  const handleAddPriceRow = () => {
    setRows(prev => [...prev, new Array(headers.length).fill('')]);
  };

  const handleUpdatePriceCell = (rowIndex: number, colIndex: number, val: string) => {
    setRows(prev =>
      prev.map((r, rIdx) =>
        rIdx === rowIndex ? r.map((c, cIdx) => (cIdx === colIndex ? val : c)) : r
      )
    );
  };

  const handleRemovePriceRow = (rowIndex: number) => {
    setRows(prev => prev.filter((_, i) => i !== rowIndex));
  };

  // ── Table 2 Operations ──
  const handleAddHotelColumn = () => {
    const colName = `Column ${hotelHeaders.length + 1}`;
    setHotelHeaders(prev => [...prev, colName]);
    setHotelRows(prev => prev.map(row => [...row, '']));
  };

  const handleRemoveHotelColumn = (colIndex: number) => {
    if (hotelHeaders.length <= 1) return;
    setHotelHeaders(prev => prev.filter((_, i) => i !== colIndex));
    setHotelRows(prev => prev.map(row => row.filter((_, i) => i !== colIndex)));
  };

  const handleUpdateHotelHeader = (colIndex: number, val: string) => {
    setHotelHeaders(prev => prev.map((h, i) => (i === colIndex ? val : h)));
  };

  const handleAddHotelRow = () => {
    setHotelRows(prev => [...prev, new Array(hotelHeaders.length).fill('')]);
  };

  const handleUpdateHotelCell = (rowIndex: number, colIndex: number, val: string) => {
    setHotelRows(prev =>
      prev.map((r, rIdx) =>
        rIdx === rowIndex ? r.map((c, cIdx) => (cIdx === colIndex ? val : c)) : r
      )
    );
  };

  const handleRemoveHotelRow = (rowIndex: number) => {
    setHotelRows(prev => prev.filter((_, i) => i !== rowIndex));
  };

  // ── Presets ──
  const load3ColPricePreset = () => {
    setTitle('TOTAL COST OF PACKAGE');
    setHeaders(['Package Type', '3 Night Manali', 'Total Package Cost']);
    setRows([
      ['(Deluxe)', 'Hotel Magestic Mountain /similar', '14,000/- Couple'],
      ['(Super Deluxe)', 'Hotel The Hadimba Retreat / Hadimba Walk inn similar', '16,000/- Couple'],
    ]);
  };

  const load5ColPricePreset = () => {
    setTitle('TOTAL COST OF PACKAGE');
    setHeaders([
      'TYPE OF VEHICLES',
      'TOURIST',
      'STD Category MAP Basic',
      'Deluxe Category MAP Basic',
      'Luxury Category MAP Basic',
    ]);
    setRows([
      ['INDIGO / SWIFT', '2', '17,500/-person', '19,500/-person', '24,500/person'],
      ['INNOVA', '4', '16,500/-person', '18,000/-person', '23,000/person'],
      ['INNOVA', '6', '14,000/-person', '16,000/-person', '21,000/person'],
      ['TEMPO TRAVELLER', '8-10', '12,800/-person', '15,050/-person', '19,000/person'],
    ]);
  };

  const loadHotelPreset = () => {
    setHotelEnabled(true);
    setHotelTitle('Accommodation Provided at:');
    setHotelHeaders(['Destination', 'Night', 'STD Hotel', 'Deluxe Hotel', 'Luxury Hotel']);
    setHotelRows([
      [
        'Nainital',
        '03',
        'Hotel Aroma / Hotel Shalimar / Similar',
        'Hotel Langdale Manor / Hotel Rio Grand / Similar',
        'Hotel Balvendra Palace / Hotel Fairhaven / Similar',
      ],
    ]);
  };

  return (
    <div className="border border-indigo-200/90 rounded-2xl bg-gradient-to-br from-indigo-50/40 via-white to-blue-50/20 p-4 sm:p-5 shadow-xs space-y-5">
      {/* Top Toggle Switch Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs shrink-0">
            <Table className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
              Package Rate & Hotel Tables
              <span className="text-[10px] font-semibold text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded-full border border-indigo-200">
                Optional
              </span>
            </h4>
            <p className="text-[11px] text-gray-500">
              Customize any headings, columns & rows for pricing matrices and hotel accommodation tables
            </p>
          </div>
        </div>

        <label className="flex items-center gap-2 cursor-pointer select-none bg-white px-3 py-1.5 rounded-lg border border-indigo-200 shadow-2xs self-end sm:self-center">
          <input
            type="checkbox"
            checked={enabled}
            onChange={e => {
              setEnabled(e.target.checked);
              if (e.target.checked && rows.length === 0) {
                if (headers.length === 0) {
                  setHeaders(['Package Type', 'Hotels / Inclusions', 'Total Package Cost']);
                }
                setRows([new Array(headers.length || 3).fill('')]);
              }
            }}
            className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500 cursor-pointer"
          />
          <span className="text-xs font-bold text-indigo-950">
            {enabled ? 'Tables Enabled' : 'Click to Enable'}
          </span>
        </label>
      </div>

      {!enabled && (
        <div className="p-3 bg-white/70 rounded-xl border border-dashed border-gray-200 text-center">
          <p className="text-xs text-gray-500">
            Tables are currently <strong>turned OFF</strong> for this package. Turn them ON to add custom rates and hotel matrices.
          </p>
        </div>
      )}

      {enabled && (
        <div className="space-y-6 pt-2">
          {/* ━━━━━━━━ TABLE 1: Cost / Pricing Table ━━━━━━━━ */}
          <div className="space-y-4 bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
            {/* Header controls for Table 1 */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-gray-100 pb-3">
              <div className="flex-1 max-w-sm">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-1">
                  Table 1 Title (Heading)
                </label>
                <Input
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="e.g. TOTAL COST OF PACKAGE"
                  className="h-8 text-xs font-bold"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold text-gray-500 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  Presets:
                </span>
                <button
                  type="button"
                  onClick={load3ColPricePreset}
                  className="text-[11px] font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-lg border border-indigo-200 transition-colors cursor-pointer"
                >
                  3-Col (Package Type | Hotel | Cost)
                </button>
                <button
                  type="button"
                  onClick={load5ColPricePreset}
                  className="text-[11px] font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 px-2.5 py-1 rounded-lg border border-purple-200 transition-colors cursor-pointer"
                >
                  5-Col (Vehicle & Pax Matrix)
                </button>
                <button
                  type="button"
                  onClick={handleAddPriceColumn}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-lg border border-emerald-200 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Column</span>
                </button>
              </div>
            </div>

            {/* Table 1 Grid */}
            <div className="overflow-x-auto rounded-lg border border-gray-200">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 text-gray-700 font-bold border-b border-gray-200">
                  <tr>
                    <th className="p-2 w-10 text-center text-gray-400">#</th>
                    {headers.map((h, colIdx) => (
                      <th key={colIdx} className="p-2 min-w-[140px]">
                        <div className="flex items-center gap-1">
                          <Input
                            value={h}
                            onChange={e => handleUpdatePriceHeader(colIdx, e.target.value)}
                            placeholder={`Heading ${colIdx + 1}`}
                            className="h-7 text-xs font-bold bg-white text-gray-800"
                          />
                          {headers.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemovePriceColumn(colIdx)}
                              title="Delete Column"
                              className="text-gray-400 hover:text-red-500 p-1 shrink-0 cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </th>
                    ))}
                    <th className="p-2 w-12 text-center text-gray-400">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {rows.map((row, rowIdx) => (
                    <tr key={rowIdx} className="hover:bg-gray-50/60">
                      <td className="p-2 text-center font-bold text-gray-400">
                        {rowIdx + 1}
                      </td>
                      {headers.map((_, colIdx) => (
                        <td key={colIdx} className="p-1.5">
                          <Input
                            value={row[colIdx] || ''}
                            onChange={e => handleUpdatePriceCell(rowIdx, colIdx, e.target.value)}
                            placeholder="Enter text / price..."
                            className="h-8 text-xs font-medium"
                          />
                        </td>
                      ))}
                      <td className="p-1.5 text-center">
                        <button
                          type="button"
                          onClick={() => handleRemovePriceRow(rowIdx)}
                          title="Delete Row"
                          className="text-gray-400 hover:text-red-600 transition-colors p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {rows.length === 0 && (
                    <tr>
                      <td
                        colSpan={headers.length + 2}
                        className="p-4 text-center text-xs text-gray-400 italic"
                      >
                        No rows added yet. Click &quot;Add Row&quot; below or pick a preset above!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={handleAddPriceRow}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100/70 px-3 py-1.5 rounded-lg border border-indigo-200 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Row</span>
              </button>
              <div className="text-[11px] text-gray-500">
                {headers.length} columns &bull; {rows.length} rows configured
              </div>
            </div>
          </div>

          {/* ━━━━━━━━ TABLE 2: Accommodation / Hotel Table (Optional Sub-Table) ━━━━━━━━ */}
          <div className="space-y-4 bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
            {/* Toggle bar for Table 2 */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="hotel-table-checkbox"
                  checked={hotelEnabled}
                  onChange={e => {
                    setHotelEnabled(e.target.checked);
                    if (e.target.checked && hotelRows.length === 0) {
                      loadHotelPreset();
                    }
                  }}
                  className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500 cursor-pointer"
                />
                <label
                  htmlFor="hotel-table-checkbox"
                  className="text-xs font-bold uppercase tracking-wider text-gray-700 cursor-pointer flex items-center gap-2 select-none"
                >
                  <Hotel className="w-4 h-4 text-indigo-600" />
                  <span>Include Accommodation / Hotel Table</span>
                </label>
              </div>

              {hotelEnabled && (
                <div className="flex flex-wrap items-center gap-2">
                  <Input
                    value={hotelTitle}
                    onChange={e => setHotelTitle(e.target.value)}
                    placeholder="Table 2 Title (e.g. Accommodation Provided at:)"
                    className="h-8 text-xs font-bold max-w-xs"
                  />
                  <button
                    type="button"
                    onClick={handleAddHotelColumn}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-lg border border-emerald-200 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Column</span>
                  </button>
                </div>
              )}
            </div>

            {hotelEnabled && (
              <>
                {/* Table 2 Grid */}
                <div className="overflow-x-auto rounded-lg border border-gray-200">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-100 text-gray-700 font-bold border-b border-gray-200">
                      <tr>
                        <th className="p-2 w-10 text-center text-gray-400">#</th>
                        {hotelHeaders.map((h, colIdx) => (
                          <th key={colIdx} className="p-2 min-w-[140px]">
                            <div className="flex items-center gap-1">
                              <Input
                                value={h}
                                onChange={e => handleUpdateHotelHeader(colIdx, e.target.value)}
                                placeholder={`Heading ${colIdx + 1}`}
                                className="h-7 text-xs font-bold bg-white text-gray-800"
                              />
                              {hotelHeaders.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => handleRemoveHotelColumn(colIdx)}
                                  title="Delete Column"
                                  className="text-gray-400 hover:text-red-500 p-1 shrink-0 cursor-pointer"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </th>
                        ))}
                        <th className="p-2 w-12 text-center text-gray-400">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {hotelRows.map((hRow, hIdx) => (
                        <tr key={hIdx} className="hover:bg-gray-50/60">
                          <td className="p-2 text-center font-bold text-gray-400">
                            {hIdx + 1}
                          </td>
                          {hotelHeaders.map((_, cIdx) => (
                            <td key={cIdx} className="p-1.5">
                              <Input
                                value={hRow[cIdx] || ''}
                                onChange={e => handleUpdateHotelCell(hIdx, cIdx, e.target.value)}
                                placeholder="Enter text..."
                                className="h-8 text-xs font-medium"
                              />
                            </td>
                          ))}
                          <td className="p-1.5 text-center">
                            <button
                              type="button"
                              onClick={() => handleRemoveHotelRow(hIdx)}
                              title="Delete Row"
                              className="text-gray-400 hover:text-red-600 transition-colors p-1 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                      {hotelRows.length === 0 && (
                        <tr>
                          <td
                            colSpan={hotelHeaders.length + 2}
                            className="p-4 text-center text-xs text-gray-400 italic"
                          >
                            No hotel rows added yet. Click &quot;Add Hotel Row&quot; below!
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={handleAddHotelRow}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100/70 px-3 py-1.5 rounded-lg border border-indigo-200 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Hotel Row</span>
                  </button>
                  <div className="text-[11px] text-gray-500">
                    {hotelHeaders.length} columns &bull; {hotelRows.length} rows configured
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
