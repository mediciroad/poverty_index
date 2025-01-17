import ReactECharts from 'echarts-for-react';
import { Card } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState, useMemo } from 'react';

type ChartType = 'bar' | 'line' | 'scatter' | 'pie' | 'boxplot';

const DataExplorer = () => {
  const [chartType, setChartType] = useState<ChartType>('bar');
  const [xField, setXField] = useState<string>('DC_HPN_NAME');
  const [yField, setYField] = useState<string>('Total population');

  const { data, isLoading } = useQuery({
    queryKey: ['demographic_data'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('demographic_data')
        .select('*');
      if (error) throw error;
      return data;
    }
  });

  const availableFields = useMemo(() => {
    if (!data || data.length === 0) return [];
    return Object.keys(data[0]).filter(key => 
      key !== 'geometry' && 
      key !== 'GEOID' && 
      key !== 'GLOBALID' &&
      key !== 'GIS_ID'
    );
  }, [data]);

  const getChartOption = () => {
    if (!data) return {};

    const baseOption = {
      title: {
        text: 'DC Demographics Explorer'
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: chartType === 'scatter' ? 'cross' : 'shadow'
        }
      },
      toolbox: {
        feature: {
          dataZoom: {
            yAxisIndex: 'none'
          },
          restore: {},
          saveAsImage: {}
        }
      },
      legend: {
        data: [yField]
      },
      dataZoom: [
        {
          type: 'inside',
          start: 0,
          end: 100
        },
        {
          start: 0,
          end: 100
        }
      ]
    };

    switch (chartType) {
      case 'bar':
        return {
          ...baseOption,
          xAxis: {
            type: 'category',
            data: data.map(d => d[xField]),
            axisLabel: { rotate: 45 }
          },
          yAxis: {
            type: 'value',
            name: yField
          },
          series: [{
            name: yField,
            type: 'bar',
            data: data.map(d => d[yField])
          }]
        };

      case 'line':
        return {
          ...baseOption,
          xAxis: {
            type: 'category',
            data: data.map(d => d[xField]),
            axisLabel: { rotate: 45 }
          },
          yAxis: {
            type: 'value',
            name: yField
          },
          series: [{
            name: yField,
            type: 'line',
            data: data.map(d => d[yField])
          }]
        };

      case 'scatter':
        return {
          ...baseOption,
          xAxis: {
            type: 'value',
            name: xField,
            scale: true
          },
          yAxis: {
            type: 'value',
            name: yField,
            scale: true
          },
          series: [{
            name: yField,
            type: 'scatter',
            data: data.map(d => [d[xField], d[yField]])
          }]
        };

      case 'pie':
        return {
          ...baseOption,
          series: [{
            name: yField,
            type: 'pie',
            radius: '50%',
            data: data.map(d => ({
              name: d[xField],
              value: d[yField]
            }))
          }]
        };

      case 'boxplot':
        const values = data.map(d => d[yField]).filter(v => !isNaN(v));
        return {
          ...baseOption,
          xAxis: {
            type: 'category',
            data: [yField]
          },
          yAxis: {
            type: 'value',
            name: yField
          },
          series: [{
            name: yField,
            type: 'boxplot',
            data: [values]
          }]
        };

      default:
        return baseOption;
    }
  };

  if (isLoading) return <div className="p-4">Loading...</div>;

  return (
    <div className="p-4 h-[calc(100vh-3rem)]">
      <Card className="w-full h-full flex flex-col">
        <div className="p-4 space-x-4 flex items-center border-b">
          <Select value={chartType} onValueChange={(value: ChartType) => setChartType(value)}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select chart type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="bar">Bar Chart</SelectItem>
              <SelectItem value="line">Line Chart</SelectItem>
              <SelectItem value="scatter">Scatter Plot</SelectItem>
              <SelectItem value="pie">Pie Chart</SelectItem>
              <SelectItem value="boxplot">Box Plot</SelectItem>
            </SelectContent>
          </Select>

          <Select value={xField} onValueChange={setXField}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select X axis field" />
            </SelectTrigger>
            <SelectContent>
              {availableFields.map(field => (
                <SelectItem key={field} value={field}>
                  {field.replace(/_/g, ' ')}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={yField} onValueChange={setYField}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select Y axis field" />
            </SelectTrigger>
            <SelectContent>
              {availableFields.map(field => (
                <SelectItem key={field} value={field}>
                  {field.replace(/_/g, ' ')}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex-1">
          <ReactECharts 
            option={getChartOption()} 
            style={{ height: '100%', width: '100%' }}
            opts={{ renderer: 'svg' }}
          />
        </div>
      </Card>
    </div>
  );
};

export default DataExplorer;