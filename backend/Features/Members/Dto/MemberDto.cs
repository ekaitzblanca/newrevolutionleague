namespace NewRevolutionLeague.Features.Members.Dto;

/// <summary>A league member and their platform details.</summary>
public sealed record MemberDto(
    Guid id_member,
    string nickname,
    string discord,
    string? platform,
    string? platform_id);
