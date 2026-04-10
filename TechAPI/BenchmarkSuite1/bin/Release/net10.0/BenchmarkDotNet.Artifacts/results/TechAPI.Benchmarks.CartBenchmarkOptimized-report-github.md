```

BenchmarkDotNet v0.15.2, Windows 11 (10.0.26200.7623)
13th Gen Intel Core i7-13650HX 2.60GHz, 1 CPU, 20 logical and 14 physical cores
.NET SDK 10.0.102
  [Host]     : .NET 10.0.2 (10.0.225.61305), X64 RyuJIT AVX2
  DefaultJob : .NET 10.0.2 (10.0.225.61305), X64 RyuJIT AVX2


```
| Method             | Mean     | Error   | StdDev   | Median   | Gen0   | Allocated |
|------------------- |---------:|--------:|---------:|---------:|-------:|----------:|
| GetCartOptimized   | 227.0 μs | 4.34 μs | 11.21 μs | 223.3 μs | 1.9531 |  24.95 KB |
| AddToCartOptimized | 454.3 μs | 7.63 μs | 16.59 μs | 451.2 μs | 0.9766 |  22.95 KB |
