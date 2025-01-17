import ReactECharts from 'echarts-for-react';
import { Card } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const DataExplorer = () => {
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

  if (isLoading) return <div className="p-4">Loading...</div>;

  const option = {
    title: {
      text: 'DC Demographics Explorer'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['Population']
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: data?.map(d => d.DC_HPN_NAME) || []
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: 'Total Population',
        type: 'bar',
        data: data?.map(d => d["Total population"]) || []
      }
    ],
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
    ],
    toolbox: {
      feature: {
        dataZoom: {
          yAxisIndex: 'none'
        },
        restore: {},
        saveAsImage: {}
      }
    }
  };

  return (
    <div className="p-4 h-[calc(100vh-3rem)]"> {/* Adjust height to account for navbar */}
      <Card className="w-full h-full">
        <ReactECharts 
          option={option} 
          style={{ height: '100%', width: '100%' }}
          opts={{ renderer: 'svg' }}
        />
      </Card>
    </div>
  );
};

export default DataExplorer;