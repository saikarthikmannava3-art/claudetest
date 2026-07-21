import { useState, useMemo, useCallback } from 'react';

export interface FilterConfig<T> {
  field: keyof T;
  operator: 'equals' | 'contains' | 'startsWith' | 'endsWith' | 'greaterThan' | 'lessThan' | 'between' | 'in';
  value: any;
  caseSensitive?: boolean;
}

export interface SortConfig<T> {
  field: keyof T;
  direction: 'asc' | 'desc';
}

export const useDataFilter = <T extends Record<string, any>>(data: T[]) => {
  const [filters, setFilters] = useState<FilterConfig<T>[]>([]);
  const [sortConfig, setSortConfig] = useState<SortConfig<T> | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFields, setSearchFields] = useState<(keyof T)[]>([]);

  // Apply filters
  const applyFilters = useCallback(
    (items: T[]) => {
      return items.filter(item => {
        return filters.every(filter => {
          const fieldValue = item[filter.field];

          switch (filter.operator) {
            case 'equals':
              return fieldValue === filter.value;

            case 'contains': {
              const itemStr = String(fieldValue);
              const filterStr = String(filter.value);
              return filter.caseSensitive
                ? itemStr.includes(filterStr)
                : itemStr.toLowerCase().includes(filterStr.toLowerCase());
            }

            case 'startsWith': {
              const itemStr = String(fieldValue);
              const filterStr = String(filter.value);
              return filter.caseSensitive
                ? itemStr.startsWith(filterStr)
                : itemStr.toLowerCase().startsWith(filterStr.toLowerCase());
            }

            case 'endsWith': {
              const itemStr = String(fieldValue);
              const filterStr = String(filter.value);
              return filter.caseSensitive
                ? itemStr.endsWith(filterStr)
                : itemStr.toLowerCase().endsWith(filterStr.toLowerCase());
            }

            case 'greaterThan':
              return Number(fieldValue) > Number(filter.value);

            case 'lessThan':
              return Number(fieldValue) < Number(filter.value);

            case 'between':
              return (
                Number(fieldValue) >= Number(filter.value[0]) &&
                Number(fieldValue) <= Number(filter.value[1])
              );

            case 'in':
              return Array.isArray(filter.value)
                ? filter.value.includes(fieldValue)
                : false;

            default:
              return true;
          }
        });
      });
    },
    [filters]
  );

  // Apply search
  const applySearch = useCallback(
    (items: T[]) => {
      if (!searchQuery.trim() || searchFields.length === 0) {
        return items;
      }

      const query = searchQuery.toLowerCase();
      return items.filter(item => {
        return searchFields.some(field => {
          const value = item[field];
          if (value === null || value === undefined) return false;
          return String(value).toLowerCase().includes(query);
        });
      });
    },
    [searchQuery, searchFields]
  );

  // Apply sorting
  const applySort = useCallback(
    (items: T[]) => {
      if (!sortConfig) return items;

      return [...items].sort((a, b) => {
        const aValue = a[sortConfig.field];
        const bValue = b[sortConfig.field];

        let comparison = 0;

        if (aValue === null || aValue === undefined) comparison = 1;
        else if (bValue === null || bValue === undefined) comparison = -1;
        else if (typeof aValue === 'string' && typeof bValue === 'string') {
          comparison = aValue.localeCompare(bValue);
        } else if (typeof aValue === 'number' && typeof bValue === 'number') {
          comparison = aValue - bValue;
        } else {
          comparison = String(aValue).localeCompare(String(bValue));
        }

        return sortConfig.direction === 'asc' ? comparison : -comparison;
      });
    },
    [sortConfig]
  );

  // Filtered and sorted data
  const filteredData = useMemo(() => {
    let result = data;
    result = applyFilters(result);
    result = applySearch(result);
    result = applySort(result);
    return result;
  }, [data, applyFilters, applySearch, applySort]);

  // Filter management
  const addFilter = useCallback((filter: FilterConfig<T>) => {
    setFilters(prev => [...prev, filter]);
  }, []);

  const removeFilter = useCallback((index: number) => {
    setFilters(prev => prev.filter((_, i) => i !== index));
  }, []);

  const clearFilters = useCallback(() => {
    setFilters([]);
  }, []);

  const updateFilter = useCallback((index: number, filter: FilterConfig<T>) => {
    setFilters(prev => prev.map((f, i) => (i === index ? filter : f)));
  }, []);

  // Sort management
  const setSort = useCallback((field: keyof T, direction?: 'asc' | 'desc') => {
    setSortConfig(prev => {
      // Toggle direction if same field
      if (prev && prev.field === field) {
        if (direction) {
          return { field, direction };
        }
        return {
          field,
          direction: prev.direction === 'asc' ? 'desc' : 'asc',
        };
      }
      return { field, direction: direction || 'asc' };
    });
  }, []);

  const clearSort = useCallback(() => {
    setSortConfig(null);
  }, []);

  // Search management
  const setSearch = useCallback((query: string, fields: (keyof T)[]) => {
    setSearchQuery(query);
    setSearchFields(fields);
  }, []);

  const clearSearch = useCallback(() => {
    setSearchQuery('');
  }, []);

  return {
    // Data
    filteredData,
    originalData: data,

    // Filters
    filters,
    addFilter,
    removeFilter,
    clearFilters,
    updateFilter,

    // Sort
    sortConfig,
    setSort,
    clearSort,

    // Search
    searchQuery,
    setSearch,
    clearSearch,

    // Stats
    totalItems: data.length,
    filteredItems: filteredData.length,
  };
};
