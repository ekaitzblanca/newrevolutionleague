namespace NewRevolutionLeague.Features.Members.Command;

public sealed record CreateMemberCommand(
    string nickname,
    string discord,
    string? platform,
    string? platform_id);
