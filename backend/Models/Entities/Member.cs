namespace NewRevolutionLeague.Models.Entities;

public sealed class Member()
{
    public Guid id_member { get; set; }
    public string nickname { get; set; }
    public string discord { get; set; }
    public string? platform { get; set; }
    public string? platform_id { get; set; }
}
