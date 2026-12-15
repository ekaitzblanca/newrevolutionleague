namespace NewRevolutionLeague.Features.Members.Command;

public sealed record UpdateMemberCommand(
    string nickname,
    string discord,
    string? platform,
    string? platform_id);
