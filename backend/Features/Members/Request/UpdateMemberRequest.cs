using System.ComponentModel.DataAnnotations;

namespace NewRevolutionLeague.Features.Members.Request;

/// <summary>The fields used to replace a member's details.</summary>
public sealed record UpdateMemberRequest
{
    public string nickname { get; init; } = string.Empty;

    public string discord { get; init; } = string.Empty;

    public string? platform { get; init; }
    public string? platform_id { get; init; }
}
