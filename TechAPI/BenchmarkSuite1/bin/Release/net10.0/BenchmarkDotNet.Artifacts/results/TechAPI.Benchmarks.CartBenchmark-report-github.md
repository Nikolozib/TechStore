```

BenchmarkDotNet v0.15.2, Windows 11 (10.0.26200.7623)
13th Gen Intel Core i7-13650HX 2.60GHz, 1 CPU, 20 logical and 14 physical cores
.NET SDK 10.0.102
  [Host]     : .NET 10.0.2 (10.0.225.61305), X64 RyuJIT AVX2
  DefaultJob : .NET 10.0.2 (10.0.225.61305), X64 RyuJIT AVX2


```
| Method    | Mean     | Error    | StdDev   | Median   | Gen0   | Allocated |
|---------- |---------:|---------:|---------:|---------:|-------:|----------:|
| GetCart   | 239.3 μs |  6.74 μs | 19.12 μs | 233.3 μs | 1.4648 |  23.67 KB |
| AddToCart | 644.5 μs | 13.78 μs | 39.10 μs | 640.3 μs | 1.9531 |  44.33 KB |
