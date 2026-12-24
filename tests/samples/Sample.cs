// C# sample for Treelights tests.
#nullable enable
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Example.Scan;

/// <summary>An open port on a host.</summary>
public record Port(int Number, string? Service = null);

[Serializable]
public sealed class Sample<T> where T : notnull
{
    private const int MaxPorts = 1_024;
    private readonly Dictionary<string, List<Port>> _hosts = new();

    public string Host { get; init; } = "10.0.0.1";

    public event EventHandler<Port>? Found;

    public async Task<IEnumerable<Port>> OpenAsync(params int[] ports)
    {
        await Task.Delay(TimeSpan.FromSeconds(0.5));
        var open = ports.Where(p => p is > 0 and < MaxPorts).Select(p => new Port(p)).ToList();
        foreach (var port in open) Found?.Invoke(this, port);

        return _hosts.TryGetValue(Host, out var known) ? known.Concat(open) : open;
    }

    public static string Describe(Port port) => port switch
    {
        { Number: 22 } => "ssh",
        { Service: not null } => $"{port.Service}:{port.Number:D5}\n",
        _ => @"C:\temp\unknown.log",
    };

    // TODO: read this from a file
    public string Query => """
        SELECT "host" FROM scans
        """;
}
