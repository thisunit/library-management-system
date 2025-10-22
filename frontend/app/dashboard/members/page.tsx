"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  UserPlus,
  Search,
  Edit,
  Trash2,
  UserX,
  Calendar,
  Mail,
  Phone,
  MapPin,
} from "lucide-react";
import { membersAPI } from "@/lib/api";
import type { Member, MemberFormData } from "@/types/library";

export default function MembersPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [formData, setFormData] = useState<MemberFormData>({
    username: "",
    password: "",
    email: "",
    phoneNumber: "",
    memberId: "",
    membershipType: "BASIC",
    address: "",
    maxBooksAllowed: 3,
  });

  useEffect(() => {
    fetchMembers();
  }, []);

  const fetchMembers = async () => {
    try {
      const data = await membersAPI.getAll();
      setMembers(data);
    } catch (error) {
      console.error("Failed to fetch members:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateMember = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await membersAPI.create(formData);
      await fetchMembers();
      setShowCreateForm(false);
      resetForm();
      alert("Member created successfully!");
    } catch (error) {
      console.error("Failed to create member:", error);
      alert("Failed to create member. Please try again.");
    }
  };

  const handleUpdateMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember) return;

    try {
      await membersAPI.update(editingMember.id, formData);
      await fetchMembers();
      setEditingMember(null);
      resetForm();
      alert("Member updated successfully!");
    } catch (error) {
      console.error("Failed to update member:", error);
      alert("Failed to update member. Please try again.");
    }
  };

  const handleDeactivateMember = async (id: number) => {
    if (!confirm("Are you sure you want to deactivate this member?")) return;

    try {
      await membersAPI.deactivate(id);
      await fetchMembers();
      alert("Member deactivated successfully!");
    } catch (error) {
      console.error("Failed to deactivate member:", error);
      alert("Failed to deactivate member. Please try again.");
    }
  };

  const handleDeleteMember = async (id: number) => {
    if (
      !confirm(
        "Are you sure you want to delete this member? This action cannot be undone."
      )
    )
      return;

    try {
      await membersAPI.delete(id);
      await fetchMembers();
      alert("Member deleted successfully!");
    } catch (error) {
      console.error("Failed to delete member:", error);
      alert("Failed to delete member. Please try again.");
    }
  };

  const resetForm = () => {
    setFormData({
      username: "",
      password: "",
      email: "",
      phoneNumber: "",
      memberId: "",
      membershipType: "BASIC",
      address: "",
      maxBooksAllowed: 3,
    });
  };

  const startEdit = (member: Member) => {
    setEditingMember(member);
    setFormData({
      username: member.username,
      password: "", // Don't populate password
      email: member.email,
      phoneNumber: member.phoneNumber || "",
      memberId: member.memberId,
      membershipType: member.membershipType,
      membershipStartDate: member.membershipStartDate,
      membershipExpiryDate: member.membershipExpiryDate,
      address: member.address || "",
      dateOfBirth: member.dateOfBirth,
      emergencyContact: member.emergencyContact || "",
      maxBooksAllowed: member.maxBooksAllowed,
    });
    setShowCreateForm(true);
  };

  const cancelEdit = () => {
    setEditingMember(null);
    setShowCreateForm(false);
    resetForm();
  };

  const filteredMembers = members.filter(
    (member) =>
      member.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.memberId.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const membershipTypeColors: Record<string, string> = {
    BASIC: "bg-blue-100 text-blue-800",
    PREMIUM: "bg-purple-100 text-purple-800",
    STUDENT: "bg-green-100 text-green-800",
    SENIOR: "bg-orange-100 text-orange-800",
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-2 border-t-transparent border-gray-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Members Management
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Create and manage library members
          </p>
        </div>
        <Button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="flex items-center gap-2"
        >
          <UserPlus className="h-4 w-4" />
          {showCreateForm ? "Cancel" : "Add Member"}
        </Button>
      </div>

      {/* Create/Edit Form */}
      {showCreateForm && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>
                {editingMember ? "Edit Member" : "Create New Member"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={
                  editingMember ? handleUpdateMember : handleCreateMember
                }
                className="space-y-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="memberId">Member ID *</Label>
                    <Input
                      id="memberId"
                      value={formData.memberId}
                      onChange={(e) =>
                        setFormData({ ...formData, memberId: e.target.value })
                      }
                      placeholder="M001"
                      required
                      disabled={!!editingMember}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="username">Username *</Label>
                    <Input
                      id="username"
                      value={formData.username}
                      onChange={(e) =>
                        setFormData({ ...formData, username: e.target.value })
                      }
                      placeholder="john.doe"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="password">
                      Password{" "}
                      {editingMember ? "(leave blank to keep current)" : "*"}
                    </Label>
                    <Input
                      id="password"
                      type="password"
                      value={formData.password}
                      onChange={(e) =>
                        setFormData({ ...formData, password: e.target.value })
                      }
                      placeholder="••••••••"
                      required={!editingMember}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      placeholder="john@example.com"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phoneNumber">Phone Number</Label>
                    <Input
                      id="phoneNumber"
                      value={formData.phoneNumber}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          phoneNumber: e.target.value,
                        })
                      }
                      placeholder="+1234567890"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="membershipType">Membership Type *</Label>
                    <select
                      id="membershipType"
                      value={formData.membershipType}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          membershipType: e.target.value as
                            | "BASIC"
                            | "PREMIUM"
                            | "STUDENT"
                            | "SENIOR",
                        })
                      }
                      className="w-full h-10 px-3 rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800"
                      required
                    >
                      <option value="BASIC">Basic</option>
                      <option value="PREMIUM">Premium</option>
                      <option value="STUDENT">Student</option>
                      <option value="SENIOR">Senior</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="maxBooksAllowed">Max Books Allowed</Label>
                    <Input
                      id="maxBooksAllowed"
                      type="number"
                      value={formData.maxBooksAllowed}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          maxBooksAllowed: parseInt(e.target.value),
                        })
                      }
                      min="1"
                      max="10"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="dateOfBirth">Date of Birth</Label>
                    <Input
                      id="dateOfBirth"
                      type="date"
                      value={formData.dateOfBirth || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          dateOfBirth: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="membershipStartDate">
                      Membership Start Date
                    </Label>
                    <Input
                      id="membershipStartDate"
                      type="date"
                      value={formData.membershipStartDate || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          membershipStartDate: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="membershipExpiryDate">
                      Membership Expiry Date
                    </Label>
                    <Input
                      id="membershipExpiryDate"
                      type="date"
                      value={formData.membershipExpiryDate || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          membershipExpiryDate: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="address">Address</Label>
                    <Input
                      id="address"
                      value={formData.address}
                      onChange={(e) =>
                        setFormData({ ...formData, address: e.target.value })
                      }
                      placeholder="123 Main St, City, Country"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="emergencyContact">Emergency Contact</Label>
                    <Input
                      id="emergencyContact"
                      value={formData.emergencyContact}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          emergencyContact: e.target.value,
                        })
                      }
                      placeholder="+1234567890"
                    />
                  </div>
                </div>

                <div className="flex gap-2 justify-end">
                  <Button type="button" variant="outline" onClick={cancelEdit}>
                    Cancel
                  </Button>
                  <Button type="submit">
                    {editingMember ? "Update Member" : "Create Member"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search by username, email, or member ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Members List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredMembers.map((member) => (
          <motion.div
            key={member.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <Card className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-lg">{member.username}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      ID: {member.memberId}
                    </p>
                  </div>
                  <Badge
                    className={membershipTypeColors[member.membershipType]}
                  >
                    {member.membershipType}
                  </Badge>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                    <Mail className="h-4 w-4 mr-2" />
                    {member.email}
                  </div>
                  {member.phoneNumber && (
                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                      <Phone className="h-4 w-4 mr-2" />
                      {member.phoneNumber}
                    </div>
                  )}
                  {member.address && (
                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                      <MapPin className="h-4 w-4 mr-2" />
                      {member.address}
                    </div>
                  )}
                  <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                    <Calendar className="h-4 w-4 mr-2" />
                    Expires:{" "}
                    {member.membershipExpiryDate
                      ? new Date(
                          member.membershipExpiryDate
                        ).toLocaleDateString()
                      : "N/A"}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
                  <div className="text-sm">
                    <span className="text-gray-600 dark:text-gray-400">
                      Books:{" "}
                    </span>
                    <span className="font-semibold">
                      {member.currentBooksBorrowed}/{member.maxBooksAllowed}
                    </span>
                  </div>
                  <Badge variant={member.active ? "default" : "secondary"}>
                    {member.active ? "Active" : "Inactive"}
                  </Badge>
                </div>

                <div className="flex gap-2 mt-4">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => startEdit(member)}
                    className="flex-1"
                  >
                    <Edit className="h-4 w-4 mr-1" />
                    Edit
                  </Button>
                  {member.active ? (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDeactivateMember(member.id)}
                      className="flex-1"
                    >
                      <UserX className="h-4 w-4 mr-1" />
                      Deactivate
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDeleteMember(member.id)}
                      className="flex-1 text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4 mr-1" />
                      Delete
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {filteredMembers.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <UserPlus className="h-12 w-12 mx-auto text-gray-400 mb-3" />
            <p className="text-gray-600 dark:text-gray-400">
              {searchTerm
                ? "No members found matching your search"
                : "No members yet. Create your first member!"}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
