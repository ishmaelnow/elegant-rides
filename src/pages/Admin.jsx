import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { UserPlus, Users, Shield } from "lucide-react";
import { toast } from "sonner";

export default function Admin() {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("user");
  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ["me"],
    queryFn: () => base44.auth.me(),
  });

  const { data: allUsers = [] } = useQuery({
    queryKey: ["all-users"],
    queryFn: () => base44.entities.User.list(),
  });

  const inviteUser = useMutation({
    mutationFn: async ({ email, role }) => {
      await base44.users.inviteUser(email, role);
    },
    onSuccess: (_, variables) => {
      toast.success(`Invitation sent to ${variables.email} as ${variables.role}`);
      setEmail("");
      setRole("user");
      queryClient.invalidateQueries({ queryKey: ["all-users"] });
    },
    onError: (error) => {
      toast.error(`Failed to invite user: ${error.message}`);
    },
  });

  if (user?.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-600">
              <Shield className="w-5 h-5" />
              Access Denied
            </CardTitle>
            <CardDescription>
              You need admin privileges to access this page
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  const getRoleBadgeColor = (role) => {
    if (role === "admin") return "bg-red-100 text-red-800 border-red-200";
    if (role === "driver") return "bg-blue-100 text-blue-800 border-blue-200";
    return "bg-gray-100 text-gray-800 border-gray-200";
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gray-900 rounded-xl flex items-center justify-center">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Admin Panel</h1>
            <p className="text-gray-500">Manage users and invite new members</p>
          </div>
        </div>

        {/* Invite User Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserPlus className="w-5 h-5" />
              Invite New User
            </CardTitle>
            <CardDescription>
              Send an invitation email to add a new user with a specific role
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-3">
              <Input
                placeholder="user@example.com"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1"
              />
              <Select value={role} onValueChange={setRole}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="user">Rider</SelectItem>
                  <SelectItem value="driver">Driver</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
              <Button
                onClick={() => inviteUser.mutate({ email, role })}
                disabled={!email || inviteUser.isPending}
                className="bg-gray-900 hover:bg-gray-800"
              >
                {inviteUser.isPending ? "Sending..." : "Invite"}
              </Button>
            </div>
            <p className="text-xs text-gray-500 mt-3">
              💡 Tip: Use different emails in incognito/different browsers to test multiple roles simultaneously
            </p>
          </CardContent>
        </Card>

        {/* Users List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              All Users ({allUsers.length})
            </CardTitle>
            <CardDescription>
              Current users in the system
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {allUsers.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-8">No users yet</p>
              ) : (
                allUsers.map((u) => (
                  <div
                    key={u.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{u.full_name || u.email}</p>
                      <p className="text-sm text-gray-500">{u.email}</p>
                    </div>
                    <Badge className={getRoleBadgeColor(u.role)}>
                      {u.role}
                    </Badge>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Testing Instructions */}
        <Card className="bg-blue-50 border-blue-200">
          <CardHeader>
            <CardTitle className="text-blue-900">Testing Guide</CardTitle>
            <CardDescription className="text-blue-700">
              How to test multiple roles simultaneously
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-blue-900 space-y-2">
            <p>1. <strong>Invite users</strong> with different roles using the form above</p>
            <p>2. <strong>Open multiple browsers/windows:</strong></p>
            <ul className="ml-6 space-y-1 list-disc">
              <li>Regular Chrome window → Login as rider (role: user)</li>
              <li>Incognito window → Login as driver (role: driver)</li>
              <li>Firefox/Safari → Login as admin (role: admin)</li>
            </ul>
            <p>3. <strong>Test interactions:</strong> Book rides, accept rides, manage users, etc.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}