import ReactECharts from 'echarts-for-react';
import { Card } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState, useMemo } from 'react';
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

type ChartType = 'bar' | 'line' | 'scatter' | 'pie' | 'boxplot' | 'donut' | 'radialBar' | 'stackedBar' | 'groupedBar';

const DataExplorer = () => {
  const [chartType, setChartType] = useState<ChartType>('bar');
  const [xField, setXField] = useState<string>('DC_HPN_NAME');
  const [yFields, setYFields] = useState<string[]>(['Total population']);
  const [chartColor, setChartColor] = useState<string>('#1f77b4');
  const [isStacked, setIsStacked] = useState(false);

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
          dataZoom: { yAxisIndex: 'none' },
          restore: {},
          saveAsImage: {}
        }
      },
      legend: {
        data: yFields
      },
      color: [chartColor],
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
      case 'groupedBar':
        return {
          ...baseOption,
          xAxis: {
            type: 'category',
            data: data.map(d => d[xField]),
            axisLabel: { rotate: 45 }
          },
          yAxis: {
            type: 'value'
          },
          series: yFields.map(field => ({
            name: field,
            type: 'bar',
            data: data.map(d => d[field])
          }))
        };

      case 'stackedBar':
        return {
          ...baseOption,
          xAxis: {
            type: 'category',
            data: data.map(d => d[xField]),
            axisLabel: { rotate: 45 }
          },
          yAxis: {
            type: 'value'
          },
          series: yFields.map(field => ({
            name: field,
            type: 'bar',
            stack: 'total',
            data: data.map(d => d[field])
          }))
        };

      case 'bar':
        return {
          ...baseOption,
          xAxis: {
            type: 'category',
            data: data.map(d => d[xField]),
            axisLabel: { rotate: 45 }
          },
          yAxis: yFields.map((field, index) => ({
            type: 'value',
            name: field,
            position: index === 0 ? 'left' : 'right'
          })),
          series: yFields.map((field, index) => ({
            name: field,
            type: 'bar',
            yAxisIndex: index,
            data: data.map(d => d[field])
          }))
        };

      case 'line':
        return {
          ...baseOption,
          xAxis: {
            type: 'category',
            data: data.map(d => d[xField]),
            axisLabel: { rotate: 45 }
          },
          yAxis: yFields.map((field, index) => ({
            type: 'value',
            name: field,
            position: index === 0 ? 'left' : 'right'
          })),
          series: yFields.map((field, index) => ({
            name: field,
            type: 'line',
            yAxisIndex: index,
            data: data.map(d => d[field])
          }))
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
            name: yFields[0],
            scale: true
          },
          series: [{
            name: yFields[0],
            type: 'scatter',
            data: data.map(d => [d[xField], d[yFields[0]]])
          }]
        };

      case 'donut':
        return {
          ...baseOption,
          series: [{
            name: yFields[0],
            type: 'pie',
            radius: ['40%', '70%'],
            data: data.map(d => ({
              name: d[xField],
              value: d[yFields[0]]
            }))
          }]
        };

      case 'radialBar':
        return {
          ...baseOption,
          polar: {},
          radiusAxis: {
            type: 'category',
            data: data.map(d => d[xField]),
            z: 10
          },
          angleAxis: {
            max: Math.max(...data.map(d => d[yFields[0]])),
          },
          series: [{
            type: 'bar',
            data: data.map(d => d[yFields[0]]),
            coordinateSystem: 'polar'
          }]
        };

      case 'pie':
        return {
          ...baseOption,
          series: [{
            name: yFields[0],
            type: 'pie',
            radius: '50%',
            data: data.map(d => ({
              name: d[xField],
              value: d[yFields[0]]
            }))
          }]
        };

      case 'boxplot':
        const values = data.map(d => d[yFields[0]]).filter(v => !isNaN(v));
        return {
          ...baseOption,
          xAxis: {
            type: 'category',
            data: [yFields[0]]
          },
          yAxis: {
            type: 'value',
            name: yFields[0]
          },
          series: [{
            name: yFields[0],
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
        <div className="p-4 space-x-4 flex items-center border-b flex-wrap gap-4">
          <Select value={chartType} onValueChange={(value: ChartType) => setChartType(value)}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select chart type" />
            </SelectTrigger>
            <SelectContent className="bg-white">
              <SelectItem value="bar">Bar Chart</SelectItem>
              <SelectItem value="groupedBar">Grouped Bar Chart</SelectItem>
              <SelectItem value="stackedBar">Stacked Bar Chart</SelectItem>
              <SelectItem value="line">Line Chart</SelectItem>
              <SelectItem value="scatter">Scatter Plot</SelectItem>
              <SelectItem value="pie">Pie Chart</SelectItem>
              <SelectItem value="donut">Donut Chart</SelectItem>
              <SelectItem value="radialBar">Radial Bar</SelectItem>
              <SelectItem value="boxplot">Box Plot</SelectItem>
            </SelectContent>
          </Select>

          <Select value={xField} onValueChange={setXField}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select X axis field" />
            </SelectTrigger>
            <SelectContent className="bg-white">
              {availableFields.map(field => (
                <SelectItem key={field} value={field}>
                  {field.replace(/_/g, ' ')}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="flex flex-col gap-2">
            <Label>Y Fields (Multiple)</Label>
            <Select
              value={yFields[0]}
              onValueChange={(value) => setYFields([value])}
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Select Y axis fields" />
              </SelectTrigger>
              <SelectContent className="bg-white">
                {availableFields.map(field => (
                  <SelectItem key={field} value={field}>
                    {field.replace(/_/g, ' ')}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2">
            <Label>Chart Color</Label>
            <Input
              type="color"
              value={chartColor}
              onChange={(e) => setChartColor(e.target.value)}
              className="w-[100px] h-[38px]"
            />
          </div>

          {(chartType === 'bar' || chartType === 'line') && (
            <div className="flex items-center gap-2">
              <Switch
                checked={isStacked}
                onCheckedChange={setIsStacked}
                id="stacked-mode"
              />
              <Label htmlFor="stacked-mode">Stacked Mode</Label>
            </div>
          )}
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