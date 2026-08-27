import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { Activity, Cpu, TrendingUp } from 'lucide-react';

interface MetricPoint {
  timestamp: Date;
  cpu: number;
  ram: number;
}

interface RealtimeHealthChartProps {
  currentCpu: number;
  currentRam: number;
  threshold: number;
  isArabic: boolean;
}

export const RealtimeHealthChart: React.FC<RealtimeHealthChartProps> = ({
  currentCpu,
  currentRam,
  threshold,
  isArabic,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [data, setData] = useState<MetricPoint[]>(() => {
    const now = Date.now();
    const initial: MetricPoint[] = [];
    for (let i = 59; i >= 0; i--) {
      initial.push({
        timestamp: new Date(now - i * 1000),
        cpu: Math.max(8, Math.min(95, currentCpu + (Math.sin(i / 3) * 4 + (Math.random() * 4 - 2)))),
        ram: Math.max(15, Math.min(98, currentRam + (Math.cos(i / 4) * 2 + (Math.random() * 2 - 1)))),
      });
    }
    return initial;
  });

  // Update telemetry data stream every second
  useEffect(() => {
    const interval = setInterval(() => {
      setData((prev) => {
        const now = new Date();
        const nextCpu = Math.max(5, Math.min(99, Number((currentCpu + (Math.random() * 4 - 2)).toFixed(1))));
        const nextRam = Math.max(10, Math.min(99, Number((currentRam + (Math.random() * 1.5 - 0.75)).toFixed(1))));
        const updated = [...prev.slice(1), { timestamp: now, cpu: nextCpu, ram: nextRam }];
        return updated;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [currentCpu, currentRam]);

  // D3 Chart Render
  useEffect(() => {
    if (!svgRef.current || !containerRef.current || data.length === 0) return;

    const container = containerRef.current;
    const width = container.clientWidth || 600;
    const height = 220;
    const margin = { top: 20, right: 35, bottom: 28, left: 42 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    svg
      .attr('width', width)
      .attr('height', height)
      .attr('viewBox', `0 0 ${width} ${height}`)
      .attr('class', 'overflow-visible');

    // Defs for gradients & filters
    const defs = svg.append('defs');

    // RAM Gradient
    const ramGrad = defs
      .append('linearGradient')
      .attr('id', 'ram-area-gradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '0%')
      .attr('y2', '100%');
    ramGrad.append('stop').attr('offset', '0%').attr('stop-color', '#10b981').attr('stop-opacity', 0.35);
    ramGrad.append('stop').attr('offset', '100%').attr('stop-color', '#10b981').attr('stop-opacity', 0.0);

    // CPU Gradient
    const cpuGrad = defs
      .append('linearGradient')
      .attr('id', 'cpu-area-gradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '0%')
      .attr('y2', '100%');
    cpuGrad.append('stop').attr('offset', '0%').attr('stop-color', '#06b6d4').attr('stop-opacity', 0.3);
    cpuGrad.append('stop').attr('offset', '100%').attr('stop-color', '#06b6d4').attr('stop-opacity', 0.0);

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    // Scales
    const timeExtent = d3.extent<MetricPoint, Date>(data, (d: MetricPoint) => d.timestamp);
    const xScale = d3
      .scaleTime()
      .domain([timeExtent[0] || new Date(), timeExtent[1] || new Date()])
      .range([0, innerWidth]);

    const yScale = d3.scaleLinear().domain([0, 100]).range([innerHeight, 0]);

    // Horizontal Grid Lines
    const yGrid = d3.axisLeft(yScale).ticks(5).tickSize(-innerWidth).tickFormat(() => '');
    g.append('g')
      .attr('class', 'grid text-slate-800/80 stroke-slate-800')
      .call(yGrid)
      .selectAll('line')
      .attr('stroke', '#1e293b')
      .attr('stroke-dasharray', '3,3');

    // Axes
    const xAxis = d3
      .axisBottom(xScale)
      .ticks(6)
      .tickFormat(d3.timeFormat('%H:%M:%S') as any);

    const yAxis = d3
      .axisLeft(yScale)
      .ticks(5)
      .tickFormat((d) => `${d}%`);

    g.append('g')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(xAxis)
      .attr('class', 'text-[10px] text-slate-500 font-mono')
      .selectAll('path, line')
      .attr('stroke', '#334155');

    g.append('g')
      .call(yAxis)
      .attr('class', 'text-[10px] text-slate-500 font-mono')
      .selectAll('path, line')
      .attr('stroke', '#334155');

    // Threshold Line
    if (threshold) {
      g.append('line')
        .attr('x1', 0)
        .attr('x2', innerWidth)
        .attr('y1', yScale(threshold))
        .attr('y2', yScale(threshold))
        .attr('stroke', '#f43f5e')
        .attr('stroke-width', 1.5)
        .attr('stroke-dasharray', '4,4')
        .attr('opacity', 0.7);

      g.append('text')
        .attr('x', innerWidth - 5)
        .attr('y', yScale(threshold) - 5)
        .attr('text-anchor', 'end')
        .attr('fill', '#f43f5e')
        .attr('font-size', '9px')
        .attr('font-family', 'monospace')
        .text(`Threshold (${threshold}%)`);
    }

    // Line Generators
    const ramLine = d3
      .line<MetricPoint>()
      .x((d) => xScale(d.timestamp))
      .y((d) => yScale(d.ram))
      .curve(d3.curveMonotoneX);

    const cpuLine = d3
      .line<MetricPoint>()
      .x((d) => xScale(d.timestamp))
      .y((d) => yScale(d.cpu))
      .curve(d3.curveMonotoneX);

    // Area Generators
    const ramArea = d3
      .area<MetricPoint>()
      .x((d) => xScale(d.timestamp))
      .y0(innerHeight)
      .y1((d) => yScale(d.ram))
      .curve(d3.curveMonotoneX);

    const cpuArea = d3
      .area<MetricPoint>()
      .x((d) => xScale(d.timestamp))
      .y0(innerHeight)
      .y1((d) => yScale(d.cpu))
      .curve(d3.curveMonotoneX);

    // Draw Areas
    g.append('path').datum(data).attr('fill', 'url(#cpu-area-gradient)').attr('d', cpuArea);
    g.append('path').datum(data).attr('fill', 'url(#ram-area-gradient)').attr('d', ramArea);

    // Draw Lines
    g.append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', '#06b6d4')
      .attr('stroke-width', 2)
      .attr('d', cpuLine);

    g.append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', '#10b981')
      .attr('stroke-width', 2)
      .attr('d', ramLine);

    // Latest Point Glowing Dots
    const latest = data[data.length - 1];
    if (latest) {
      // RAM dot
      g.append('circle')
        .attr('cx', xScale(latest.timestamp))
        .attr('cy', yScale(latest.ram))
        .attr('r', 4.5)
        .attr('fill', '#10b981')
        .attr('stroke', '#022c22')
        .attr('stroke-width', 2);

      // CPU dot
      g.append('circle')
        .attr('cx', xScale(latest.timestamp))
        .attr('cy', yScale(latest.cpu))
        .attr('r', 4.5)
        .attr('fill', '#06b6d4')
        .attr('stroke', '#083344')
        .attr('stroke-width', 2);
    }
  }, [data, threshold]);

  const latest = data[data.length - 1] || { cpu: currentCpu, ram: currentRam };

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 space-y-3">
      {/* Header & Legend */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-2 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <TrendingUp className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-white flex items-center gap-2">
              <span>{isArabic ? 'مخطط اتجاه الموارد اللحظي (D3.js Real-time Telemetry)' : 'D3.js Real-Time Telemetry Stream'}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
            </h3>
            <p className="text-[11px] text-slate-400">
              {isArabic ? 'تتبع فوري لاستهلاك المعالج والرام لآخر 60 ثانية' : 'Live 60-second rolling CPU & RAM trendline'}
            </p>
          </div>
        </div>

        {/* Live Legend */}
        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50" />
            <span className="text-slate-400">RAM:</span>
            <span className="font-bold text-emerald-400">{latest.ram.toFixed(1)}%</span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-sm shadow-cyan-400/50" />
            <span className="text-slate-400">CPU:</span>
            <span className="font-bold text-cyan-400">{latest.cpu.toFixed(1)}%</span>
          </div>
        </div>
      </div>

      {/* D3 SVG Chart Container */}
      <div ref={containerRef} className="w-full relative min-h-[220px] select-none">
        <svg ref={svgRef} className="w-full h-[220px]" />
      </div>
    </div>
  );
};
